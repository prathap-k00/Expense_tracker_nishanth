# Architecture

FinanceOS is a monorepo with three application surfaces:

- `backend`: Flask API and data model.
- `frontend`: Customer-facing finance app.
- `frontend-admin`: Admin operations console.

## High-Level Flow

```mermaid
flowchart LR
  Customer["Customer React app\nlocalhost:5173"] --> API["Flask API\n/api"]
  Admin["Admin React app\nlocalhost:5174"] --> API
  API --> DB["SQLAlchemy database\nSQLite or PostgreSQL"]
  API --> Ollama["Ollama local LLM"]
  API --> Redis["Redis\nfuture Celery jobs"]
  API --> Brokers["Broker scaffolds"]
  API --> Banks["Bank sync scaffolds"]
```

## Backend

The backend uses the Flask app factory in `backend/app/__init__.py`.

Startup responsibilities:

- Load `Config` from `backend/app/config.py`.
- Configure CORS for `/api/*`.
- Initialize SQLAlchemy, JWT, and Flask-Migrate.
- Register route blueprints.
- Add a suspended-account guard for bearer-token API requests.
- Expose `/api/health`.

### Backend Modules

| Path | Responsibility |
| --- | --- |
| `backend/app/models.py` | SQLAlchemy models for users, finance records, chat messages, integrations, and notifications. |
| `backend/app/routes/auth.py` | Registration and login. |
| `backend/app/routes/expenses.py` | Expense list, create, update, and delete. |
| `backend/app/routes/income.py` | Income list and create. |
| `backend/app/routes/budgets.py` | Budget list and create. |
| `backend/app/routes/analytics.py` | User finance summary. |
| `backend/app/routes/chatbot.py` | Chat history, AI replies, and natural-language finance commands. |
| `backend/app/routes/integrations.py` | Bank and broker scaffolds. |
| `backend/app/routes/admin.py` | Admin dashboard, user management, transactions, AI stats, reports, support, roles, and audit endpoints. |
| `backend/app/services/analytics_service.py` | Monthly finance summary calculations. |
| `backend/app/services/chatbot_service.py` | Ollama request handling. |

## Data Model

Core entities:

- `User`: email, full name, password hash, and role.
- `Expense`: amount, category, date, notes, payment method, merchant, tags, recurring flag.
- `Income`: amount, source, date, notes.
- `Budget`: month, category, limit amount.
- `ChatMessage`: user and assistant chat history.

Integration-ready entities:

- `BrokerAccount`
- `InvestmentHolding`
- `BankAccount`
- `BankTransaction`
- `Notification`

## Authentication and Authorization

Customer APIs use JWT bearer authentication:

```text
Authorization: Bearer <access_token>
```

Admin APIs accept either:

```text
X-Admin-Key: <ADMIN_API_KEY>
```

or a JWT belonging to a user whose role is one of:

- `admin`
- `super_admin`
- `moderator`

Some admin login verification also accepts `support` and `analyst` roles, but protected admin route access is enforced by `admin_required`.

Suspended users are blocked in two places:

- Login returns `403` for users with role `suspended`.
- Existing bearer tokens for suspended users are rejected by the Flask `before_request` guard.

## Frontend App

The customer frontend is a Vite React app. It stores the JWT in `localStorage` and attaches it through the Axios client in `frontend/src/api/client.js`.

Primary routes:

| Route | Screen |
| --- | --- |
| `/login` | Login |
| `/signup` | Registration |
| `/` | Dashboard |
| `/expenses` | Expense tracking |
| `/income` | Income tracking |
| `/budgets` | Budget management |
| `/chat` | AI chatbot |
| `/settings` | Settings |

Protected routes render inside `AppShell`.

## Admin App

The admin frontend is a separate Vite React app. It stores the admin key in Zustand state and attaches it as `X-Admin-Key` through `frontend-admin/src/api/adminClient.js`.

Primary routes:

| Route | Screen |
| --- | --- |
| `/login` | Admin key login |
| `/` | Admin dashboard |
| `/users` | User list |
| `/users/active` | Active users |
| `/users/:userId` | User detail and operations |

In local development, the admin dev server proxies `/api` to the backend.

## AI Chatbot Behavior

`POST /api/chatbot/message` first checks whether the message can be interpreted as a finance command. Supported command categories include:

- Add, update, or delete an expense.
- Add, update, or delete income.
- Add, update, or delete a budget.

If no direct command matches, the backend sends finance context to Ollama and stores both user and assistant messages.

## Current Extension Points

- Replace scaffolds in `backend/app/integrations` with real broker and bank providers.
- Add migrations for production database changes instead of relying on `db.create_all`.
- Wire Celery tasks to Redis for notifications, sync jobs, or recurring analytics.
- Replace illustrative admin metrics with first-class subscription, audit, and support tables.
