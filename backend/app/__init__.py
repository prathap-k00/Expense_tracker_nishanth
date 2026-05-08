import urllib.error
import urllib.request
from flask import Flask
from sqlalchemy import text
from flask_cors import CORS
from .config import Config
from .extensions import db, jwt, migrate
from .routes import register_blueprints


def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    CORS(app, resources={r"/api/*": {"origins": app.config["CORS_ORIGINS"].split(",")}})

    db.init_app(app)
    jwt.init_app(app)
    migrate.init_app(app, db)

    register_blueprints(app)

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
