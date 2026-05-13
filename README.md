# FinanceOS

FinanceOS is a full-stack personal finance platform for tracking income, expenses, budgets, AI-assisted finance actions, and admin operations. The repository is organized as a monorepo with a Flask REST API, a customer-facing React app, and a separate React admin console.

## Features

- JWT-based user registration and login.
- Expense tracking with categories, merchants, payment methods, tags, and recurring flags.
- Income tracking by source.
- Monthly budget creation by category.
- Dashboard analytics for income, expenses, savings, and spending trends.
- AI chatbot backed by Ollama for finance Q&A and natural-language CRUD actions.
- Admin console for dashboard metrics, user search, user status changes, password resets, and activity views.
- Broker and bank integration scaffolds for future provider implementations.
- Docker Compose setup for backend, frontend, admin, and Redis.

## Tech Stack

| Area | Technology |
| --- | --- |
| Backend | Flask, Flask-JWT-Extended, Flask-SQLAlchemy, Flask-Migrate, Flask-CORS |
| Database | SQLite by default, PostgreSQL-compatible through `DATABASE_URL` |
| AI | Ollama, LangChain integration hook |
| Background jobs | Celery and Redis scaffolding |
| Frontend | React, Vite, React Router, Axios, Tailwind CSS, Recharts, Zustand |
| Admin frontend | React, Vite, React Router, Axios, TanStack Query, Tailwind CSS, Zustand |

## Repository Layout

```text
projectnishanth/
  backend/                 Flask API service
    app/
      routes/              Auth, finance, AI, integrations, and admin APIs
      services/            Analytics and chatbot service logic
      integrations/        Broker and bank provider scaffolds
      models.py            SQLAlchemy models
      config.py            Environment-backed app configuration
      __init__.py          Flask app factory and health route
    run.py                 Local backend entry point
    requirements.txt
  frontend/                Customer-facing React app
    src/api/               Axios client
    src/components/        Feature and layout components
    src/context/           Auth and finance state providers
    src/pages/             Dashboard, expenses, income, budgets, chat, settings
    src/routes/            React Router configuration
  frontend-admin/          Admin console React app
    src/api/               Admin Axios client
    src/layout/            Admin shell, sidebar, topbar
    src/pages/             Dashboard and user management pages
    src/store/             Admin auth and UI state
  docs/                    Project documentation
  docker-compose.yml       Multi-service local runtime
  .env.example             Example backend environment
```

## Quick Start

### Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy ..\.env.example .env
python run.py
```

The API runs on `http://localhost:5000`. On startup, `backend/run.py` creates the database tables for local development.

### Customer Frontend

```bash
cd frontend
npm install
npm run dev
```

The app runs on `http://localhost:5173` and calls `http://localhost:5000/api`.

### Admin Frontend

```bash
cd frontend-admin
npm install
npm run dev
```

The admin console runs on `http://localhost:5174`. In local development it proxies `/api` to the Flask backend. Use the `ADMIN_API_KEY` value from `.env.example` to sign in unless you configure an admin JWT flow.

### Docker

```bash
docker compose up --build
```

Docker starts:

- Backend: `http://localhost:5000`
- Customer frontend: `http://localhost:5173`
- Admin frontend: `http://localhost:5174`
- Redis: `localhost:6379`

## Environment

Copy `.env.example` to `backend/.env` for local backend development. Important variables:

| Variable | Purpose |
| --- | --- |
| `FLASK_ENV` | Enables development behavior when set to `development`. |
| `SECRET_KEY` | Flask app secret. Use a strong generated value outside development. |
| `JWT_SECRET_KEY` | JWT signing secret. Use a strong generated value outside development. |
| `DATABASE_URL` | SQLAlchemy database URL. Defaults to SQLite. |
| `REDIS_URL` | Redis URL for Celery or future background jobs. |
| `OLLAMA_BASE_URL` | Ollama server URL. |
| `OLLAMA_MODEL` | Model name used by the chatbot service. |
| `CORS_ORIGINS` | Comma-separated allowed browser origins in production. |
| `ADMIN_API_KEY` | Shared admin key accepted by admin endpoints through `X-Admin-Key`. |

## Main Routes

Customer app routes:

- `/login`
- `/signup`
- `/`
- `/expenses`
- `/income`
- `/budgets`
- `/chat`
- `/settings`

Admin app routes:

- `/login`
- `/`
- `/users`
- `/users/active`
- `/users/:userId`

## API Overview

The backend exposes REST endpoints under `/api`. Most customer endpoints require `Authorization: Bearer <access_token>`. Admin endpoints require either `X-Admin-Key: <ADMIN_API_KEY>` or a JWT for an admin-like user role.

See [docs/API.md](docs/API.md) for endpoint details.

## Additional Documentation

- [Setup Guide](docs/SETUP.md)
- [Architecture](docs/ARCHITECTURE.md)
- [API Reference](docs/API.md)
- [Development Guide](docs/DEVELOPMENT.md)

## Notes

- The chatbot health check and free-form finance answers depend on Ollama. Run `ollama serve` and pull the configured model, for example `ollama pull llama3`.
- Several admin metrics are currently derived or illustrative because subscription, support, and audit tables are not fully modeled yet.
- Broker and bank providers are scaffolds and should be connected to real provider APIs before production use.
