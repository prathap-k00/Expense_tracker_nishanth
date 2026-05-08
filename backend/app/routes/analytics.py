from datetime import datetime
from flask import Blueprint, jsonify
from flask_jwt_extended import get_jwt_identity, jwt_required
from ..services.analytics_service import monthly_summary

analytics_bp = Blueprint("analytics", __name__, url_prefix="/api/analytics")


@analytics_bp.get("/summary")
@jwt_required()
def get_summary():
    user_id = int(get_jwt_identity())
    now = datetime.utcnow()
    return jsonify(monthly_summary(user_id=user_id, year=now.year, month=now.month))
