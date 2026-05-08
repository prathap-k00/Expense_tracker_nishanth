import re
from datetime import date
from flask import Blueprint, current_app, jsonify, request
from flask_jwt_extended import get_jwt_identity, jwt_required
from ..extensions import db
from ..models import Budget, ChatMessage, Expense, Income
from ..services.chatbot_service import LLMServiceUnavailableError, ask_local_llm

chatbot_bp = Blueprint("chatbot", __name__, url_prefix="/api/chatbot")


def _extract_expense_from_message(message: str):
    normalized = message.lower().replace("rs.", "").replace("rs", "").replace("inr", "")
    if not any(word in normalized for word in ("spent", "spend", "expense", "add")):
        return None

    amount_match = re.search(r"(\d+(?:\.\d+)?)", normalized)
    if not amount_match:
        return None

    category = "other"
    category_match = re.search(r"(?:on|for)\s+([a-zA-Z][a-zA-Z ]{1,30})", normalized)
    if category_match:
        category = category_match.group(1).strip().split()[0]

    return {"amount": float(amount_match.group(1)), "category": category}


def _normalize_message(message: str) -> str:
    return (
        message.lower()
        .replace("rs.", "")
        .replace("rs", "")
        .replace("inr", "")
        .replace("chat boat", "chatbot")
        .replace("epenses", "expenses")
        .replace("expence", "expense")
    )


def _extract_amount(message: str):
    amount_match = re.search(r"(\d+(?:\.\d+)?)", message)
    if not amount_match:
        return None
    return float(amount_match.group(1))


def _extract_id(message: str):
    id_match = re.search(r"\bid\s*(\d+)\b", message)
    if not id_match:
        return None
    return int(id_match.group(1))


def _extract_label_after_keywords(message: str, keywords):
    skip_words = {"this", "that", "the", "a", "an", "my", "month", "next", "current", "on", "in", "of", "to"}
    for keyword in keywords:
        match = re.search(rf"{keyword}\s+([a-zA-Z][a-zA-Z ]{{1,30}})", message)
        if match:
            tokens = [token for token in match.group(1).strip().split() if token not in skip_words]
            if tokens:
                return tokens[-1]
    on_match = re.search(r"\bon\s+([a-zA-Z][a-zA-Z ]{1,30})", message)
    if on_match:
        tokens = [token for token in on_match.group(1).strip().split() if token not in skip_words]
        if tokens:
            return tokens[-1]
    return None


def _apply_chat_command(user_id: int, raw_message: str):
    message = _normalize_message(raw_message)
    income_signal_words = ("salary", "credited", "credit", "received", "receive", "got", "earned", "earning")
    action = None
    if any(word in message for word in ("add", "spent", "spend", "create")) or any(
        word in message for word in income_signal_words
    ):
        action = "add"
    elif any(word in message for word in ("update", "change", "edit")):
        action = "update"
    elif any(word in message for word in ("delete", "remove")):
        action = "delete"
    if not action:
        return None

    entity = None
    if "budget" in message:
        entity = "budget"
    elif "income" in message or any(word in message for word in income_signal_words):
        entity = "income"
    elif any(word in message for word in ("expense", "expenses", "spent", "spend")):
        entity = "expense"
    if not entity:
        return None

    amount = _extract_amount(message)
    record_id = _extract_id(message)
    resolved_action = {"type": f"{entity}_{action}"}

    if entity == "expense":
        if action == "add":
            if amount is None:
                return {"reply": "Please include an amount to add the expense.", "actions": resolved_action}
            category = _extract_label_after_keywords(message, ("on", "for")) or "other"
            expense = Expense(
                user_id=user_id,
                amount=amount,
                category=category,
                date=date.today(),
                notes=f"Added from chatbot message: {raw_message}",
            )
            db.session.add(expense)
            db.session.flush()
            resolved_action.update({"success": True, "id": expense.id, "amount": amount, "category": category})
            return {"reply": f"Added expense of INR {amount:.2f} in {category}.", "actions": resolved_action}

        target = None
        if record_id:
            target = Expense.query.filter_by(user_id=user_id, id=record_id).first()
        if not target:
            category = _extract_label_after_keywords(message, ("on", "for", "category"))
            if category:
                target = (
                    Expense.query.filter_by(user_id=user_id, category=category)
                    .order_by(Expense.created_at.desc())
                    .first()
                )
        if not target:
            return {"reply": "Could not find matching expense. Use `id <number>` or category.", "actions": resolved_action}
        if action == "delete":
            db.session.delete(target)
            resolved_action.update({"success": True, "id": target.id})
            return {"reply": f"Deleted expense id {target.id}.", "actions": resolved_action}
        if amount is None:
            return {"reply": "Please include a new amount for updating expense.", "actions": resolved_action}
        target.amount = amount
        resolved_action.update({"success": True, "id": target.id, "amount": amount})
        return {"reply": f"Updated expense id {target.id} to INR {amount:.2f}.", "actions": resolved_action}

    if entity == "income":
        if action == "add":
            if amount is None:
                return {"reply": "Please include an amount to add income.", "actions": resolved_action}
            source = _extract_label_after_keywords(message, ("from", "source", "to", "as")) or "other"
            row = Income(
                user_id=user_id,
                amount=amount,
                source=source,
                date=date.today(),
                notes=f"Added from chatbot message: {raw_message}",
            )
            db.session.add(row)
            db.session.flush()
            resolved_action.update({"success": True, "id": row.id, "amount": amount, "source": source})
            return {"reply": f"Added income of INR {amount:.2f} from {source}.", "actions": resolved_action}

        target = None
        if record_id:
            target = Income.query.filter_by(user_id=user_id, id=record_id).first()
        if not target:
            source = _extract_label_after_keywords(message, ("from", "source", "to", "as"))
            if source:
                target = (
                    Income.query.filter_by(user_id=user_id, source=source)
                    .order_by(Income.created_at.desc())
                    .first()
                )
        if not target:
            return {"reply": "Could not find matching income. Use `id <number>` or source.", "actions": resolved_action}
        if action == "delete":
            db.session.delete(target)
            resolved_action.update({"success": True, "id": target.id})
            return {"reply": f"Deleted income id {target.id}.", "actions": resolved_action}
        if amount is None:
            return {"reply": "Please include a new amount for updating income.", "actions": resolved_action}
        target.amount = amount
        resolved_action.update({"success": True, "id": target.id, "amount": amount})
        return {"reply": f"Updated income id {target.id} to INR {amount:.2f}.", "actions": resolved_action}

    if action == "add":
        if amount is None:
            return {"reply": "Please include budget amount (limit) to add budget.", "actions": resolved_action}
        category = _extract_label_after_keywords(message, ("for", "category")) or "other"
        month_match = re.search(r"\b(\d{4}-\d{2})\b", message)
        month = month_match.group(1) if month_match else date.today().strftime("%Y-%m")
        budget = Budget(user_id=user_id, month=month, category=category, limit_amount=amount)
        db.session.add(budget)
        db.session.flush()
        resolved_action.update({"success": True, "id": budget.id, "amount": amount, "category": category, "month": month})
        return {"reply": f"Added budget INR {amount:.2f} for {category} in {month}.", "actions": resolved_action}

    target = None
    if record_id:
        target = Budget.query.filter_by(user_id=user_id, id=record_id).first()
    if not target:
        category = _extract_label_after_keywords(message, ("for", "category"))
        if category:
            target = (
                Budget.query.filter_by(user_id=user_id, category=category)
                .order_by(Budget.created_at.desc())
                .first()
            )
    if not target:
        return {"reply": "Could not find matching budget. Use `id <number>` or category.", "actions": resolved_action}
    if action == "delete":
        db.session.delete(target)
        resolved_action.update({"success": True, "id": target.id})
        return {"reply": f"Deleted budget id {target.id}.", "actions": resolved_action}
    if amount is None:
        return {"reply": "Please include a new limit amount for updating budget.", "actions": resolved_action}
    target.limit_amount = amount
    resolved_action.update({"success": True, "id": target.id, "amount": amount})
    return {"reply": f"Updated budget id {target.id} to INR {amount:.2f}.", "actions": resolved_action}


@chatbot_bp.get("/history")
@jwt_required()
def history():
    user_id = int(get_jwt_identity())
    messages = (
        ChatMessage.query.filter_by(user_id=user_id)
        .order_by(ChatMessage.created_at.asc())
        .limit(200)
        .all()
    )
    return jsonify(
        [
            {
                "id": msg.id,
                "role": msg.role,
                "content": msg.content,
                "created_at": msg.created_at.isoformat(),
            }
            for msg in messages
        ]
    )


@chatbot_bp.post("/message")
@jwt_required()
def chat():
    user_id = int(get_jwt_identity())
    data = request.get_json() or {}
    user_message = data.get("message", "")
    if not user_message.strip():
        return jsonify({"error": "Message is required"}), 400

    expense_total = sum(e.amount for e in Expense.query.filter_by(user_id=user_id).all())
    income_total = sum(i.amount for i in Income.query.filter_by(user_id=user_id).all())
    context = f"total_expenses={expense_total}, total_income={income_total}, savings={income_total - expense_total}"

    command_result = _apply_chat_command(user_id=user_id, raw_message=user_message)
    actions = command_result["actions"] if command_result else {"type": "none", "success": False}

    if command_result:
        answer = command_result["reply"]
    else:
        fallback_expense = _extract_expense_from_message(user_message)
        if fallback_expense:
            db.session.add(
                Expense(
                    user_id=user_id,
                    amount=fallback_expense["amount"],
                    category=fallback_expense["category"],
                    date=date.today(),
                    notes=f"Added from chatbot message: {user_message}",
                )
            )
            actions = {
                "type": "expense_add",
                "success": True,
                "amount": fallback_expense["amount"],
                "category": fallback_expense["category"],
            }

        try:
            answer = ask_local_llm(
                base_url=current_app.config["OLLAMA_BASE_URL"],
                model=current_app.config["OLLAMA_MODEL"],
                finance_context=context,
                user_message=user_message,
            )
        except LLMServiceUnavailableError as exc:
            return (
                jsonify(
                    {
                        "error": str(exc),
                        "hint": "Run `ollama serve` and `ollama pull llama3`, then retry.",
                    }
                ),
                503,
            )

    db.session.add(ChatMessage(user_id=user_id, role="user", content=user_message))
    db.session.add(ChatMessage(user_id=user_id, role="assistant", content=answer))
    db.session.commit()
    return jsonify(
        {
            "reply": answer,
            "actions": actions,
        }
    )
