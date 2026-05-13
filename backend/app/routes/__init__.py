from .admin import admin_bp
from .analytics import analytics_bp
from .auth import auth_bp
from .budgets import budgets_bp
from .chatbot import chatbot_bp
from .data import data_bp
from .expenses import expenses_bp
from .income import income_bp
from .integrations import integrations_bp


def register_blueprints(app):
    app.register_blueprint(admin_bp)
    app.register_blueprint(auth_bp)
    app.register_blueprint(expenses_bp)
    app.register_blueprint(income_bp)
    app.register_blueprint(budgets_bp)
    app.register_blueprint(analytics_bp)
    app.register_blueprint(chatbot_bp)
    app.register_blueprint(data_bp)
    app.register_blueprint(integrations_bp)
