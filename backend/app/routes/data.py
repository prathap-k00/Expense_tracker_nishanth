import csv
import io
from datetime import datetime

from flask import Blueprint, Response, jsonify, request
from flask_jwt_extended import get_jwt_identity, jwt_required

from ..extensions import db
from ..models import Budget, Expense, Income

data_bp = Blueprint("data", __name__, url_prefix="/api/data")


def _boolish(value):
    return str(value or "").strip().lower() in {"1", "true", "yes", "y"}


def _date(value):
    return datetime.fromisoformat(str(value).strip()).date()


@data_bp.get("/export")
@jwt_required()
def export_csv():
    user_id = int(get_jwt_identity())
    output = io.StringIO()
    fieldnames = [
        "type",
        "amount",
        "category",
        "source",
        "date",
        "month",
        "limit_amount",
        "notes",
        "payment_method",
        "merchant_name",
        "tags",
        "is_recurring",
    ]
    writer = csv.DictWriter(output, fieldnames=fieldnames)
    writer.writeheader()

    for row in Expense.query.filter_by(user_id=user_id).order_by(Expense.date.asc(), Expense.id.asc()).all():
        writer.writerow(
            {
                "type": "expense",
                "amount": row.amount,
                "category": row.category,
                "date": row.date.isoformat(),
                "notes": row.notes or "",
                "payment_method": row.payment_method or "",
                "merchant_name": row.merchant_name or "",
                "tags": row.tags or "",
                "is_recurring": "true" if row.is_recurring else "false",
            }
        )

    for row in Income.query.filter_by(user_id=user_id).order_by(Income.date.asc(), Income.id.asc()).all():
        writer.writerow(
            {
                "type": "income",
                "amount": row.amount,
                "source": row.source,
                "date": row.date.isoformat(),
                "notes": row.notes or "",
            }
        )

    for row in Budget.query.filter_by(user_id=user_id).order_by(Budget.month.asc(), Budget.id.asc()).all():
        writer.writerow(
            {
                "type": "budget",
                "category": row.category,
                "month": row.month,
                "limit_amount": row.limit_amount,
            }
        )

    stamp = datetime.utcnow().strftime("%Y%m%d-%H%M%S")
    return Response(
        output.getvalue(),
        mimetype="text/csv",
        headers={"Content-Disposition": f"attachment; filename=financeos-export-{stamp}.csv"},
    )


@data_bp.post("/import")
@jwt_required()
def import_csv():
    user_id = int(get_jwt_identity())
    upload = request.files.get("file")
    if not upload:
        return jsonify({"error": "CSV file is required."}), 400

    try:
      text = upload.stream.read().decode("utf-8-sig")
    except UnicodeDecodeError:
        return jsonify({"error": "CSV must be UTF-8 encoded."}), 400

    reader = csv.DictReader(io.StringIO(text))
    if not reader.fieldnames or "type" not in reader.fieldnames:
        return jsonify({"error": "CSV must include a type column."}), 400

    counts = {"expense": 0, "income": 0, "budget": 0}
    errors = []

    for index, row in enumerate(reader, start=2):
        kind = (row.get("type") or "").strip().lower()
        try:
            if kind == "expense":
                db.session.add(
                    Expense(
                        user_id=user_id,
                        amount=float(row["amount"]),
                        category=(row.get("category") or "Others").strip() or "Others",
                        date=_date(row["date"]),
                        notes=(row.get("notes") or "").strip() or None,
                        payment_method=(row.get("payment_method") or "").strip() or None,
                        merchant_name=(row.get("merchant_name") or "").strip() or None,
                        tags=(row.get("tags") or "").strip() or None,
                        is_recurring=_boolish(row.get("is_recurring")),
                    )
                )
                counts["expense"] += 1
            elif kind == "income":
                db.session.add(
                    Income(
                        user_id=user_id,
                        amount=float(row["amount"]),
                        source=(row.get("source") or row.get("category") or "Other").strip() or "Other",
                        date=_date(row["date"]),
                        notes=(row.get("notes") or "").strip() or None,
                    )
                )
                counts["income"] += 1
            elif kind == "budget":
                db.session.add(
                    Budget(
                        user_id=user_id,
                        month=(row.get("month") or "").strip(),
                        category=(row.get("category") or "Others").strip() or "Others",
                        limit_amount=float(row["limit_amount"]),
                    )
                )
                counts["budget"] += 1
            elif kind:
                errors.append(f"Row {index}: unknown type '{kind}'.")
        except (KeyError, TypeError, ValueError) as exc:
            errors.append(f"Row {index}: {exc}")

    if errors:
        db.session.rollback()
        return jsonify({"error": "Import failed.", "details": errors[:10]}), 400

    db.session.commit()
    return jsonify({"message": "Import completed.", "counts": counts})


# ---------------------------------------------------------------------------
# Bank-statement smart import (auto-detect columns & categorise)
# ---------------------------------------------------------------------------

# Keyword → category mapping for auto-categorisation
_CATEGORY_RULES = [
    # Expense categories
    (["swiggy", "zomato", "food", "restaurant", "hotel", "cafe", "dining", "dominos", "pizza", "burger", "kfc", "mcdonalds"], "Food & Dining"),
    (["amazon", "flipkart", "myntra", "shopping", "ajio", "meesho", "snapdeal", "mall"], "Shopping"),
    (["uber", "ola", "rapido", "metro", "petrol", "fuel", "diesel", "cab", "auto", "railway", "irctc", "bus", "travel", "flight", "makemytrip"], "Transport"),
    (["rent", "maintenance", "society", "housing", "pg ", "hostel"], "Rent"),
    (["netflix", "spotify", "hotstar", "prime", "subscription", "youtube", "disney", "jiocinema"], "Subscriptions"),
    (["electricity", "water", "gas", "broadband", "jio", "airtel", "vodafone", "vi ", "bsnl", "wifi", "internet", "recharge", "dth", "tata play"], "Utilities"),
    (["hospital", "medical", "pharmacy", "doctor", "apollo", "medicine", "health", "clinic", "lab", "diagnostic"], "Healthcare"),
    (["school", "college", "university", "tuition", "course", "education", "udemy", "coursera", "exam"], "Education"),
    (["emi", "loan", "insurance", "premium", "lic", "policy", "mutual fund", "sip"], "EMI & Insurance"),
    # Income sources (detected via credit column)
    (["salary", "stipend", "payroll", "wages"], "Salary"),
    (["freelance", "consulting", "contract", "project"], "Freelance"),
    (["interest", "dividend", "cashback", "reward", "refund", "rebate"], "Investment"),
]

# Known header patterns for Indian bank CSVs
_DATE_HEADERS = {"date", "txn date", "txn_date", "transaction date", "trans date", "value date", "posting date", "valuedate"}
_DESC_HEADERS = {"narration", "description", "particulars", "details", "transaction details", "remarks", "transaction remarks", "trans details", "narrative"}
_DEBIT_HEADERS = {"debit", "withdrawal", "debit amount", "debit amt", "dr", "withdrawal amt", "withdrawn"}
_CREDIT_HEADERS = {"credit", "deposit", "credit amount", "credit amt", "cr", "deposit amt", "deposited"}
_AMOUNT_HEADERS = {"amount", "transaction amount", "txn amount", "txn amt"}
_BALANCE_HEADERS = {"balance", "closing balance", "available balance", "running balance"}


def _detect_column(headers_lower, known_set):
    """Return the original header name that matches a known set (case-insensitive)."""
    for h in headers_lower:
        if h.strip().lower() in known_set:
            return h.strip()
    return None


def _categorise(description):
    """Return (category, is_income_source) based on keyword matching."""
    desc_lower = (description or "").lower()
    for keywords, category in _CATEGORY_RULES:
        for kw in keywords:
            if kw in desc_lower:
                return category
    return "Others"


def _parse_amount(value):
    """Parse an amount string, removing commas and currency symbols."""
    if not value:
        return 0.0
    cleaned = str(value).replace(",", "").replace("₹", "").replace("INR", "").replace(" ", "").strip()
    if not cleaned or cleaned == "-":
        return 0.0
    return abs(float(cleaned))


def _try_parse_date(value):
    """Try multiple date formats common in Indian bank statements."""
    if not value:
        return None
    value = str(value).strip()
    for fmt in ("%Y-%m-%d", "%d-%m-%Y", "%d/%m/%Y", "%d/%m/%y", "%m/%d/%Y", "%d-%b-%Y", "%d-%b-%y", "%Y/%m/%d"):
        try:
            return datetime.strptime(value, fmt).date()
        except ValueError:
            continue
    # Fallback: try ISO parse
    try:
        return datetime.fromisoformat(value).date()
    except (ValueError, TypeError):
        return None


@data_bp.post("/parse-bank-csv")
@jwt_required()
def parse_bank_csv():
    """Parse a bank statement CSV: detect columns, categorise transactions, return preview."""
    upload = request.files.get("file")
    if not upload:
        return jsonify({"error": "CSV file is required."}), 400

    try:
        text = upload.stream.read().decode("utf-8-sig")
    except UnicodeDecodeError:
        return jsonify({"error": "CSV must be UTF-8 encoded."}), 400

    # Remove empty leading lines that some bank exports add
    lines = text.splitlines()
    while lines and not lines[0].strip():
        lines.pop(0)
    if not lines:
        return jsonify({"error": "CSV file appears to be empty."}), 400

    reader = csv.DictReader(io.StringIO("\n".join(lines)))
    if not reader.fieldnames:
        return jsonify({"error": "Unable to detect CSV columns."}), 400

    headers = [h.strip() for h in reader.fieldnames]

    # Auto-detect column mappings
    date_col = _detect_column(headers, _DATE_HEADERS)
    desc_col = _detect_column(headers, _DESC_HEADERS)
    debit_col = _detect_column(headers, _DEBIT_HEADERS)
    credit_col = _detect_column(headers, _CREDIT_HEADERS)
    amount_col = _detect_column(headers, _AMOUNT_HEADERS)
    balance_col = _detect_column(headers, _BALANCE_HEADERS)

    mapping = {
        "date": date_col,
        "description": desc_col,
        "debit": debit_col,
        "credit": credit_col,
        "amount": amount_col,
        "balance": balance_col,
    }

    # Parse rows and auto-categorise
    transactions = []
    errors = []
    for idx, row in enumerate(reader, start=2):
        try:
            # Determine date
            raw_date = row.get(date_col, "") if date_col else ""
            parsed_date = _try_parse_date(raw_date)
            if not parsed_date:
                errors.append(f"Row {idx}: unable to parse date '{raw_date}'.")
                continue

            # Determine description
            description = (row.get(desc_col, "") if desc_col else "").strip()

            # Determine debit / credit amounts
            debit_amt = 0.0
            credit_amt = 0.0
            if debit_col and credit_col:
                debit_amt = _parse_amount(row.get(debit_col, ""))
                credit_amt = _parse_amount(row.get(credit_col, ""))
            elif amount_col:
                raw_amt = str(row.get(amount_col, "")).replace(",", "").strip()
                if raw_amt.startswith("-") or raw_amt.startswith("("):
                    debit_amt = _parse_amount(raw_amt)
                else:
                    val = _parse_amount(raw_amt)
                    # Heuristic: if there's a "Dr"/"Cr" indicator column, use it
                    if val != 0:
                        # Check for Dr/Cr indicator in description or other columns
                        all_vals = " ".join(str(v) for v in row.values()).lower()
                        if " dr" in all_vals or "debit" in all_vals:
                            debit_amt = val
                        elif " cr" in all_vals or "credit" in all_vals:
                            credit_amt = val
                        else:
                            debit_amt = val  # Default to expense

            # Skip rows with no monetary value
            if debit_amt == 0 and credit_amt == 0:
                continue

            # Classify as income or expense
            if credit_amt > 0 and debit_amt == 0:
                txn_type = "income"
                amount = credit_amt
            elif debit_amt > 0 and credit_amt == 0:
                txn_type = "expense"
                amount = debit_amt
            elif credit_amt > debit_amt:
                txn_type = "income"
                amount = credit_amt - debit_amt
            else:
                txn_type = "expense"
                amount = debit_amt - credit_amt

            category = _categorise(description)

            transactions.append({
                "row_index": idx,
                "date": parsed_date.isoformat(),
                "description": description,
                "amount": round(amount, 2),
                "type": txn_type,
                "category": category,
                "original": {k: (v or "").strip() for k, v in row.items()},
            })
        except Exception as exc:
            errors.append(f"Row {idx}: {exc}")

    return jsonify({
        "headers": headers,
        "mapping": mapping,
        "transactions": transactions[:200],
        "total_parsed": len(transactions),
        "errors": errors[:10],
        "available_categories": [
            "Food & Dining", "Shopping", "Transport", "Rent", "Subscriptions",
            "Utilities", "Healthcare", "Education", "EMI & Insurance", "Others",
            "Salary", "Freelance", "Investment",
        ],
    })


@data_bp.post("/commit-bank-import")
@jwt_required()
def commit_bank_import():
    """Commit parsed and user-confirmed bank transactions as Expense / Income records."""
    user_id = int(get_jwt_identity())
    payload = request.get_json() or {}
    transactions = payload.get("transactions", [])

    if not transactions:
        return jsonify({"error": "No transactions to import."}), 400

    counts = {"expense": 0, "income": 0}
    errors = []

    for idx, txn in enumerate(transactions):
        try:
            amount = float(txn["amount"])
            parsed_date = _try_parse_date(txn["date"])
            if not parsed_date:
                errors.append(f"Transaction {idx + 1}: invalid date '{txn.get('date')}'.")
                continue

            description = (txn.get("description") or "").strip()
            category = (txn.get("category") or "Others").strip()
            txn_type = (txn.get("type") or "expense").strip().lower()

            if txn_type == "income":
                source = category if category not in ("Others",) else "Bank Transfer"
                db.session.add(
                    Income(
                        user_id=user_id,
                        amount=amount,
                        source=source,
                        date=parsed_date,
                        notes=f"[Bank Import] {description}" if description else "[Bank Import]",
                    )
                )
                counts["income"] += 1
            else:
                db.session.add(
                    Expense(
                        user_id=user_id,
                        amount=amount,
                        category=category,
                        date=parsed_date,
                        notes=f"[Bank Import] {description}" if description else "[Bank Import]",
                        payment_method="Bank",
                        merchant_name=description[:120] if description else None,
                        is_recurring=False,
                    )
                )
                counts["expense"] += 1
        except (KeyError, TypeError, ValueError) as exc:
            errors.append(f"Transaction {idx + 1}: {exc}")

    if errors and not (counts["expense"] + counts["income"]):
        db.session.rollback()
        return jsonify({"error": "Import failed.", "details": errors[:10]}), 400

    db.session.commit()
    return jsonify({
        "message": "Bank statement imported successfully.",
        "counts": counts,
        "errors": errors[:10] if errors else [],
    })
