import os
import urllib.error
import urllib.request
from flask import Flask, jsonify, request
from sqlalchemy import text
from flask_cors import CORS
from .config import Config
from .extensions import db, jwt, migrate, mail
from .routes import register_blueprints


def _cors_origins_from_config(app):
    """Comma-separated origins; strip whitespace. '*' allows any origin (dev only)."""
    raw = (app.config.get("CORS_ORIGINS") or "*").strip()
    if raw == "*":
        return "*"
    origins = [o.strip() for o in raw.split(",") if o.strip()]
    return origins if origins else "*"


def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    # Development: allow any browser origin (localhost, 127.0.0.1, LAN IPs like http://192.168.1.4:5174).
    # Production: set FLASK_ENV=production and list real origins in CORS_ORIGINS.
    _is_dev = os.environ.get("FLASK_ENV", "").lower() == "development" or os.environ.get("FLASK_DEBUG", "0").lower() in (
        "1",
        "true",
        "yes",
    )
    cors_origins = "*" if _is_dev else _cors_origins_from_config(app)
    CORS(
        app,
        resources={
            r"/api/*": {
                "origins": cors_origins,
                "allow_headers": ["Content-Type", "Authorization", "X-Admin-Key"],
                "methods": ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
            }
        },
    )

    db.init_app(app)
    jwt.init_app(app)
    migrate.init_app(app, db)
    mail.init_app(app)

    register_blueprints(app)

    @app.before_request
    def block_suspended_jwt_session():
        """Reject Bearer JWT for accounts with role suspended (blocks old tokens after suspend)."""
        if request.method == "OPTIONS":
            return None
        path = request.path or ""
        if path.startswith("/api/auth/login") or path.startswith("/api/auth/register"):
            return None
        if not path.startswith("/api/"):
            return None
        auth = request.headers.get("Authorization") or ""
        if not auth.startswith("Bearer "):
            return None
        from flask_jwt_extended import get_jwt_identity, verify_jwt_in_request
        from flask_jwt_extended.exceptions import JWTExtendedException

        from .models import User

        try:
            verify_jwt_in_request(optional=False)
        except JWTExtendedException:
            return None

        uid = get_jwt_identity()
        if uid is None:
            return None
        try:
            user = User.query.get(int(uid))
        except (TypeError, ValueError):
            return None
        if user is not None and user.role == "suspended":
            return jsonify({"error": "This account has been suspended."}), 403
        return None

    @app.get("/api/health")
    def health():
        db_status = "ok"
        try:
            db.session.execute(text("SELECT 1"))
        except Exception:
            db_status = "error"

        ollama_status = "error"
        ollama_url = app.config["OLLAMA_BASE_URL"].rstrip("/")
        model_name = app.config["OLLAMA_MODEL"]
        try:
            with urllib.request.urlopen(f"{ollama_url}/api/tags", timeout=2) as response:
                if response.status == 200:
                    ollama_status = "ok"
        except (urllib.error.URLError, TimeoutError, ValueError):
            ollama_status = "error"

        status = "ok" if db_status == "ok" and ollama_status == "ok" else "degraded"
        return {
            "status": status,
            "services": {
                "database": db_status,
                "ollama": ollama_status,
            },
            "config": {
                "ollama_base_url": ollama_url,
                "ollama_model": model_name,
            },
        }

    return app
