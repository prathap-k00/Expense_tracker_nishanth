from datetime import datetime
from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity, jwt_required
from ..extensions import db
from ..models import Expense

expenses_bp = Blueprint("expenses", __name__, url_prefix="/api/expenses")


@expenses_bp.get("")
@jwt_required()
def list_expenses():
    user_id = int(get_jwt_identity())
    query = Expense.query.filter_by(user_id=user_id)
    category = request.args.get("category")
    if category:
        query = query.filter_by(category=category)
    expenses = query.order_by(Expense.date.desc()).all()
    return jsonify(
        [
            {
                "id": e.id,
                "amount": e.amount,
                "category": e.category,
                "date": e.date.isoformat(),
                "notes": e.notes,
                "payment_method": e.payment_method,
                "merchant_name": e.merchant_name,
                "tags": e.tags,
                "is_recurring": e.is_recurring,
            }
            for e in expenses
        ]
    )


@expenses_bp.post("")
@jwt_required()
def create_expense():
    user_id = int(get_jwt_identity())
    data = request.get_json() or {}
    expense = Expense(
        user_id=user_id,
        amount=float(data["amount"]),
        category=data["category"],
        date=datetime.fromisoformat(data["date"]).date(),
        notes=data.get("notes"),
        payment_method=data.get("payment_method"),
        merchant_name=data.get("merchant_name"),
        tags=data.get("tags"),
        is_recurring=bool(data.get("is_recurring", False)),
    )
    db.session.add(expense)
    db.session.commit()
    return jsonify({"id": expense.id}), 201


@expenses_bp.put("/<int:expense_id>")
@jwt_required()
def update_expense(expense_id: int):
    user_id = int(get_jwt_identity())
    expense = Expense.query.filter_by(id=expense_id, user_id=user_id).first_or_404()
    data = request.get_json() or {}
    for key in ["amount", "category", "notes", "payment_method", "merchant_name", "tags", "is_recurring"]:
        if key in data:
            setattr(expense, key, data[key])
    if "date" in data:
        expense.date = datetime.fromisoformat(data["date"]).date()
    db.session.commit()
    return jsonify({"message": "Expense updated"})


@expenses_bp.delete("/<int:expense_id>")
@jwt_required()
def delete_expense(expense_id: int):
    user_id = int(get_jwt_identity())
    expense = Expense.query.filter_by(id=expense_id, user_id=user_id).first_or_404()
    db.session.delete(expense)
    db.session.commit()
    return jsonify({"message": "Expense deleted"})
