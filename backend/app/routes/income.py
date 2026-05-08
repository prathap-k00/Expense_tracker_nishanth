from datetime import datetime
from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity, jwt_required
from ..extensions import db
from ..models import Income

income_bp = Blueprint("income", __name__, url_prefix="/api/income")


@income_bp.get("")
@jwt_required()
def list_income():
    user_id = int(get_jwt_identity())
    rows = Income.query.filter_by(user_id=user_id).order_by(Income.date.desc()).all()
    return jsonify(
        [{"id": x.id, "amount": x.amount, "source": x.source, "date": x.date.isoformat(), "notes": x.notes} for x in rows]
    )


@income_bp.post("")
@jwt_required()
def create_income():
    user_id = int(get_jwt_identity())
    data = request.get_json() or {}
    row = Income(
        user_id=user_id,
        amount=float(data["amount"]),
        source=data["source"],
        date=datetime.fromisoformat(data["date"]).date(),
        notes=data.get("notes"),
    )
    db.session.add(row)
    db.session.commit()
    return jsonify({"id": row.id}), 201
