# Setup Guide

This guide covers local development setup for the backend API, customer frontend, admin frontend, Ollama, and Docker Compose.

## Prerequisites

- Python 3.10 or newer.
- Node.js 18 or newer.
- npm.
- Docker Desktop, if using Docker Compose.
- Ollama, if testing chatbot responses.

## Backend Setup

From the repository root:

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy ..\.env.example .env
python run.py
```

The backend starts on `http://localhost:5000`.

`run.py` creates database tables automatically during local startup. With the default `DATABASE_URL=sqlite:///financeos.db`, SQLite stores the database inside the backend Flask instance path.

## Customer Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The customer app starts on `http://localhost:5173` and uses `http://localhost:5000/api` as its API base URL.

## Admin Frontend Setup

```bash
cd frontend-admin
npm install
npm run dev
```

The admin app starts on `http://localhost:5174`. Its Vite dev server proxies `/api` to `http://127.0.0.1:5000` unless `VITE_PROXY_TARGET` is set.

To sign in locally, use the key configured by `ADMIN_API_KEY`. The example value is:

```text
dev-financeos-admin-key
```

## Ollama Setup

The chatbot endpoint can execute direct finance commands without Ollama, but free-form AI answers require the configured local model.

```bash
ollama serve
ollama pull llama3
```

If you use another model, update `OLLAMA_MODEL` in `backend/.env`.

## Docker Compose

From the repository root:

```bash
docker compose up --build
```

Services:

| Service | URL |
| --- | --- |
| Backend | `http://localhost:5000` |
| Customer frontend | `http://localhost:5173` |
| Admin frontend | `http://localhost:5174` |
| Redis | `localhost:6379` |

## Environment Variables

Use `.env.example` as the source for local defaults.

| Variable | Default in example | Description |
| --- | --- | --- |
| `FLASK_ENV` | `development` | Enables development CORS behavior. |
| `SECRET_KEY` | placeholder | Flask secret key. Replace outside local development. |
| `JWT_SECRET_KEY` | placeholder | JWT signing secret. Replace outside local development. |
| `DATABASE_URL` | `sqlite:///financeos.db` | SQLAlchemy connection string. |
| `REDIS_URL` | `redis://redis:6379/0` | Redis connection string for background jobs. |
| `OLLAMA_BASE_URL` | `http://localhost:11434` | Ollama API base URL. |
| `OLLAMA_MODEL` | `llama3` | Ollama model used for chatbot replies. |
| `CORS_ORIGINS` | localhost frontend origins | Allowed browser origins in production mode. |
| `ADMIN_API_KEY` | `dev-financeos-admin-key` | Shared key for admin API access. |

## Health Check

Use:

```bash
curl http://localhost:5000/api/health
```

The response reports database and Ollama status. If Ollama is not running, the app can still serve most API endpoints, but health will be `degraded`.
