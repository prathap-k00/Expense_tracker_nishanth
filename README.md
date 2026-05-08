# FinanceOS - AI Personal Finance Platform

FinanceOS is a full-stack personal finance platform inspired by INDmoney, Walnut, CRED, and Zerodha Console.

## Tech Stack

- Frontend: React, React Router, Axios, Tailwind CSS, Recharts, Context API
- Backend: Flask REST API, SQLAlchemy, JWT, CORS, SocketIO-ready
- Database: SQLite (default) or PostgreSQL (production)
- AI: LangChain + Ollama local LLM support
- Background jobs: Celery + Redis (optional)

## Monorepo Structure

```text
projectnishanth/
  backend/
    app/
      routes/
      services/
      integrations/
      models.py
      schemas.py
      extensions.py
      config.py
      __init__.py
    run.py
    requirements.txt
  frontend/
    src/
      api/
      components/
      context/
      pages/
      routes/
      App.jsx
      main.jsx
    package.json
    vite.config.js
    tailwind.config.js
  docker-compose.yml
  .env.example
```

## Core Modules Implemented

- Auth (JWT)
- Expense tracking (add/edit/delete/list + filters)
- Income tracking
- Budget management
- Analytics summary APIs
- AI chatbot endpoint (local LLM-ready via Ollama)
- Broker integration scaffolds (Upstox, Angel One, Zerodha)
- Bank sync scaffolds (Setu/AA style structure)
- Notification and audit-ready model structure

## Run Locally

### Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy ..\.env.example .env
python run.py
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Docker

```bash
docker compose up --build
```

## Notes

- AI chatbot is configured for local models (Ollama) and works offline.
- Celery/Redis and WebSocket modules are included as extension points.
- Swap SQLite with PostgreSQL via environment variable.
