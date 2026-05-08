from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity, jwt_required
from ..integrations.banks import BankSyncService
from ..integrations.brokers import BrokerService

integrations_bp = Blueprint("integrations", __name__, url_prefix="/api/integrations")


@integrations_bp.post("/broker/portfolio")
@jwt_required()
def broker_portfolio():
    _user_id = int(get_jwt_identity())
    data = request.get_json() or {}
    return jsonify(BrokerService.fetch_portfolio(data["broker_name"], data["access_token"]))


@integrations_bp.post("/bank/transactions")
@jwt_required()
def bank_transactions():
    _user_id = int(get_jwt_identity())
    data = request.get_json() or {}
    return jsonify({"transactions": BankSyncService.fetch_transactions(data["provider"], data["access_token"])})
