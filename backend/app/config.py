import os
import secrets
from datetime import timedelta


class Config:
    SECRET_KEY = os.getenv("SECRET_KEY") or secrets.token_hex(32)
    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY") or secrets.token_hex(32)
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(hours=24)
    SQLALCHEMY_DATABASE_URI = os.getenv("DATABASE_URL", "sqlite:///financeos.db")
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379/0")
    OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
    OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "llama3")
    CORS_ORIGINS = os.getenv("CORS_ORIGINS", "*")
    # Admin API: X-Admin-Key must match. Empty env value falls back to dev default.
    ADMIN_API_KEY = (os.getenv("ADMIN_API_KEY") or "dev-financeos-admin-key").strip() or "dev-financeos-admin-key"
