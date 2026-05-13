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
