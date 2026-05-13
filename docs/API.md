# API Reference

The Flask API is served from `http://localhost:5000/api` in local development.

## Authentication

Customer endpoints use JWT bearer tokens:

```text
Authorization: Bearer <access_token>
```

Admin endpoints use either:

```text
X-Admin-Key: <ADMIN_API_KEY>
```

or an admin JWT where the user role is `admin`, `super_admin`, or `moderator`.

## Health

### `GET /api/health`

Checks database and Ollama connectivity.

Response:

```json
{
  "status": "ok",
  "services": {
    "database": "ok",
    "ollama": "ok"
  },
  "config": {
    "ollama_base_url": "http://localhost:11434",
    "ollama_model": "llama3"
  }
}
```

If Ollama is unavailable, `status` is `degraded`.

## Auth

### `POST /api/auth/register`

Creates a user account.

Body:

```json
{
  "email": "user@example.com",
  "full_name": "Demo User",
  "password": "secret123"
}
```

Success: `201`

```json
{
  "message": "Registered successfully"
}
```

### `POST /api/auth/login`

Authenticates a user and returns a JWT.

Body:

```json
{
  "email": "user@example.com",
  "password": "secret123"
}
```

Success:

```json
{
  "access_token": "<jwt>",
  "user": {
    "id": 1,
    "name": "Demo User"
  }
}
```

Suspended users receive `403`.

## Expenses

All expense routes require a bearer token.

### `GET /api/expenses`

Lists expenses for the current user, newest first.

Optional query:

- `category`: exact category filter.

Response:

```json
[
  {
    "id": 1,
    "amount": 450.0,
    "category": "food",
    "date": "2026-05-13",
    "notes": "Lunch",
    "payment_method": "card",
    "merchant_name": "Cafe",
    "tags": "work",
    "is_recurring": false
  }
]
```

### `POST /api/expenses`

Creates an expense.

Body:

```json
{
  "amount": 450,
  "category": "food",
  "date": "2026-05-13",
  "notes": "Lunch",
  "payment_method": "card",
  "merchant_name": "Cafe",
  "tags": "work",
  "is_recurring": false
}
```

Success: `201`

```json
{
  "id": 1
}
```

### `PUT /api/expenses/{expense_id}`

Updates an expense owned by the current user. Any of these fields may be supplied:

- `amount`
- `category`
- `date`
- `notes`
- `payment_method`
- `merchant_name`
- `tags`
- `is_recurring`

Success:

```json
{
  "message": "Expense updated"
}
```

### `DELETE /api/expenses/{expense_id}`

Deletes an expense owned by the current user.

Success:

```json
{
  "message": "Expense deleted"
}
```

## Income

All income routes require a bearer token.

### `GET /api/income`

Lists income rows for the current user, newest first.

Response:

```json
[
  {
    "id": 1,
    "amount": 50000.0,
    "source": "salary",
    "date": "2026-05-01",
    "notes": "May salary"
  }
]
```

### `POST /api/income`

Creates an income row.

Body:

```json
{
  "amount": 50000,
  "source": "salary",
  "date": "2026-05-01",
  "notes": "May salary"
}
```

Success: `201`

```json
{
  "id": 1
}
```

## Budgets

All budget routes require a bearer token.

### `GET /api/budgets`

Lists budgets for the current user.

Response:

```json
[
  {
    "id": 1,
    "month": "2026-05",
    "category": "food",
    "limit_amount": 10000.0
  }
]
```

### `POST /api/budgets`

Creates a budget.

Body:

```json
{
  "month": "2026-05",
  "category": "food",
  "limit_amount": 10000
}
```

Success: `201`

```json
{
  "id": 1
}
```

## Analytics

### `GET /api/analytics/summary`

Requires a bearer token. Returns the current user's monthly summary for the current UTC month.

The response is produced by `monthly_summary` in `backend/app/services/analytics_service.py` and includes totals and category-level spending information used by the dashboard.

## Chatbot

All chatbot routes require a bearer token.

### `GET /api/chatbot/history`

Returns up to 200 chat messages for the current user, oldest first.

Response:

```json
[
  {
    "id": 1,
    "role": "user",
    "content": "Summarize my spending",
    "created_at": "2026-05-13T10:00:00"
  }
]
```

### `POST /api/chatbot/message`

Sends a message to the assistant.

Body:

```json
{
  "message": "Add expense 250 on food"
}
```

Success:

```json
{
  "reply": "Added expense of INR 250.00 in food.",
  "actions": {
    "type": "expense_add",
    "success": true,
    "id": 1,
    "amount": 250.0,
    "category": "food"
  }
}
```

Supported direct command types:

- `expense_add`, `expense_update`, `expense_delete`
- `income_add`, `income_update`, `income_delete`
- `budget_add`, `budget_update`, `budget_delete`

If no command is matched, the backend asks the configured Ollama model. If Ollama is unavailable, the endpoint returns `503` with a hint.

## Integrations

Integration routes require a bearer token.

### `POST /api/integrations/broker/portfolio`

Body:

```json
{
  "broker_name": "zerodha",
  "access_token": "<provider-token>"
}
```

Returns the broker service scaffold response.

### `POST /api/integrations/bank/transactions`

Body:

```json
{
  "provider": "setu",
  "access_token": "<provider-token>"
}
```

Returns:

```json
{
  "transactions": []
}
```

## Admin

Admin endpoints require `X-Admin-Key` or an accepted admin JWT.

### `POST /api/admin/auth/verify`

Verifies an admin API key or admin-like JWT.

Body for API key mode:

```json
{
  "api_key": "dev-financeos-admin-key"
}
```

Success:

```json
{
  "ok": true,
  "mode": "api_key",
  "role": "super_admin",
  "label": "API key operator"
}
```

### `GET /api/admin/dashboard`

Returns platform stats, chart series, server health, top feature usage, AI load, and recent activity.

### `GET /api/admin/users`

Lists users with pagination and filters.

Query parameters:

- `page`: default `1`.
- `per_page`: minimum `5`, maximum `100`, default `10`.
- `q`: case-insensitive name or email search.
- `status`: `active` or `suspended`.
- `active_days`: filters active users updated within 1 to 90 days.
- `sort`: `joined`, `name`, `email`, or `active`.
- `order`: `asc` or `desc`.

### `GET /api/admin/users/{user_id}`

Returns one user with aggregate income and expense totals.

### `PATCH /api/admin/users/{user_id}`

Updates user profile fields.

Body fields:

- `full_name`
- `email`
- `role`

### `POST /api/admin/users/{user_id}/reset-password`

Resets a user's password.

Body:

```json
{
  "password": "newSecret123"
}
```

Passwords must be at least 6 characters.

### `POST /api/admin/users/{user_id}/verify`

Returns a verification acknowledgement. This does not currently persist a dedicated verification field.

### `POST /api/admin/users/{user_id}/suspend`

Sets the user's role to `suspended`.

### `POST /api/admin/users/{user_id}/activate`

Restores a suspended user's role to `user`.

### `GET /api/admin/transactions`

Lists combined expenses and income records.

Query parameters:

- `page`
- `per_page`
- `type`: `all`, `expense`, or `income`.
- `user_id`
- `category`
- `min_amount`

Response also includes top categories, daily volume, and high-value outflow alerts.

### Additional Admin Endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/admin/ai/stats` | AI message totals, estimates, logs, and daily request chart. |
| `GET` | `/api/admin/subscriptions/summary` | Derived subscription plan and MRR summary. |
| `GET` | `/api/admin/reports/summary` | Report and analytics placeholder summary. |
| `POST` | `/api/admin/notifications/broadcast` | Acknowledges a notification broadcast request. |
| `GET` | `/api/admin/audit` | Placeholder audit and security activity. |
| `GET` | `/api/admin/support/tickets` | Placeholder support tickets. |
| `GET` | `/api/admin/roles` | Supported admin role definitions. |
