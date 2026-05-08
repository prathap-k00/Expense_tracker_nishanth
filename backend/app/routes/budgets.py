from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity, jwt_required
from ..extensions import db
from ..models import Budget

budgets_bp = Blueprint("budgets", __name__, url_prefix="/api/budgets")


@budgets_bp.get("")
@jwt_required()
def list_budgets():
    user_id = int(get_jwt_identity())
    rows = Budget.query.filter_by(user_id=user_id).all()
    return jsonify([{"id": b.id, "month": b.month, "category": b.category, "limit_amount": b.limit_amount} for b in rows])


@budgets_bp.post("")
@jwt_required()
def create_budget():
    user_id = int(get_jwt_identity())
    data = request.get_json() or {}
    budget = Budget(user_id=user_id, month=data["month"], category=data["category"], limit_amount=float(data["limit_amount"]))
    db.session.add(budget)
    db.session.commit()
    return jsonify({"id": budget.id}), 201
