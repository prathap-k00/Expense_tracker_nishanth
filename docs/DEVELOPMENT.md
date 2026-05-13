# Development Guide

## Common Commands

Backend:

```bash
cd backend
.venv\Scripts\activate
python run.py
```

Customer frontend:

```bash
cd frontend
npm run dev
npm run build
```

Admin frontend:

```bash
cd frontend-admin
npm run dev
npm run build
```

Full stack with Docker:

```bash
docker compose up --build
```

## Local Development Workflow

1. Start the Flask backend.
2. Start the customer frontend or admin frontend, depending on the feature being worked on.
3. Register a customer account through `/signup` or call `POST /api/auth/register`.
4. For admin work, sign in with `ADMIN_API_KEY`.
5. Use `/api/health` to verify database and Ollama status.

## Backend Conventions

- Add new REST endpoints under `backend/app/routes`.
- Register new route blueprints in `backend/app/routes/__init__.py`.
- Keep database models in `backend/app/models.py`.
- Put shared business logic in `backend/app/services` instead of route handlers when it grows beyond request parsing and response formatting.
- Use JWT protection for customer-owned data.
- Use `admin_required` for admin-only routes.
- Prefer migrations for production schema changes. `db.create_all()` in `run.py` is a local convenience.

## Frontend Conventions

Customer app:

- API calls go through `frontend/src/api/client.js`.
- Auth state lives in `frontend/src/context/AuthContext.jsx`.
- Finance state lives in `frontend/src/context/FinanceContext.jsx`.
- Protected routes are configured in `frontend/src/routes/AppRoutes.jsx`.

Admin app:

- API calls go through `frontend-admin/src/api/adminClient.js`.
- Admin auth state lives in `frontend-admin/src/store/authStore.js`.
- Admin routes are configured in `frontend-admin/src/routes/AppRoutes.jsx`.
- Vite proxies `/api` to the Flask backend in local development.

## Adding a Customer Feature

1. Add or update the backend model if data persistence is needed.
2. Add route handlers under `backend/app/routes`.
3. Register the route blueprint if it is a new module.
4. Add frontend API calls through the Axios client.
5. Add state management in context or a store if multiple screens need it.
6. Add the page or component under the matching feature directory.
7. Add a route in `frontend/src/routes/AppRoutes.jsx` when needed.

## Adding an Admin Feature

1. Add the protected backend endpoint in `backend/app/routes/admin.py` or a new admin route module.
2. Return data in a stable shape suitable for table, chart, or detail views.
3. Add the admin client call.
4. Add a page in `frontend-admin/src/pages`.
5. Add navigation in the admin layout when the page should be discoverable.
6. Add the route in `frontend-admin/src/routes/AppRoutes.jsx`.

## Chatbot Commands

The chatbot route supports natural-language finance changes before falling back to Ollama. Useful local examples:

```text
Add expense 250 on food
Update expense id 3 to 400
Delete expense id 3
Add income 50000 from salary
Update income id 2 to 55000
Add budget 10000 for food 2026-05
Delete budget id 4
```

If a command cannot find the target by ID, it may try to match by category or source.

## Production Checklist

- Replace placeholder `SECRET_KEY` and `JWT_SECRET_KEY`.
- Use PostgreSQL or another production database through `DATABASE_URL`.
- Set `FLASK_ENV=production`.
- Set explicit `CORS_ORIGINS` values.
- Replace the shared `ADMIN_API_KEY` flow with a stronger admin authentication path if needed.
- Configure HTTPS and secure deployment headers at the reverse proxy.
- Add database migrations and backup strategy.
- Connect real broker, bank, subscription, support, audit, and notification providers.
- Run frontend builds before deployment.

## Known Gaps

- No automated test suite is currently documented in package scripts or backend tooling.
- Admin subscription, report, audit, support, and notification endpoints include placeholder or derived data.
- Customer income and budget APIs currently support list/create only; update/delete can be added to match expenses.
- Ollama availability is optional for most app workflows but required for free-form chatbot answers.
