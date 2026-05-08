from datetime import date, timedelta
from sqlalchemy import extract, func
from ..extensions import db
from ..models import Budget, Expense, Income


def monthly_summary(user_id: int, year: int, month: int):
    expenses = (
        db.session.query(func.coalesce(func.sum(Expense.amount), 0.0))
        .filter(
            Expense.user_id == user_id,
            extract("year", Expense.date) == year,
            extract("month", Expense.date) == month,
        )
        .scalar()
    )
    income = (
        db.session.query(func.coalesce(func.sum(Income.amount), 0.0))
        .filter(
            Income.user_id == user_id,
            extract("year", Income.date) == year,
            extract("month", Income.date) == month,
        )
        .scalar()
    )
    total_income = float(income or 0.0)
    total_expenses = float(expenses or 0.0)
    savings = float((income or 0.0) - (expenses or 0.0))

    month_key = f"{year}-{month:02d}"
    month_expenses = (
        Expense.query.filter(
            Expense.user_id == user_id,
            extract("year", Expense.date) == year,
            extract("month", Expense.date) == month,
        )
        .order_by(Expense.date.asc())
        .all()
    )
    month_budgets = Budget.query.filter_by(user_id=user_id, month=month_key).all()

    top_category = _top_expense_category(month_expenses)
    budget_warning = _budget_warning(month_expenses, month_budgets)
    recurring = _recurring_subscriptions(month_expenses)
    unusual = _unusual_spending_pattern(user_id, year, month)
    savings_suggestion = _savings_suggestion(total_income, total_expenses, top_category, budget_warning)
    health_score = _financial_health_score(
        total_income=total_income,
        total_expenses=total_expenses,
        budget_warning=budget_warning,
        unusual=unusual,
    )

    return {
        "total_income": total_income,
        "total_expenses": total_expenses,
        "savings": savings,
        "spending_summary": _spending_summary(total_income, total_expenses, savings),
        "top_expense_category": top_category,
        "unusual_spending_pattern": unusual,
        "budget_warnings": budget_warning,
        "savings_suggestion": savings_suggestion,
        "recurring_subscriptions": recurring,
        "monthly_financial_health_score": health_score,
    }


def _spending_summary(total_income: float, total_expenses: float, savings: float):
    if total_income <= 0:
        return "No income recorded this month yet. Add income entries for a complete monthly summary."
    spend_ratio = (total_expenses / total_income) * 100 if total_income else 0
    return (
        f"You spent {total_expenses:.2f} of {total_income:.2f} this month "
        f"({spend_ratio:.1f}% of income), leaving savings of {savings:.2f}."
    )


def _top_expense_category(month_expenses):
    if not month_expenses:
        return {"category": "N/A", "amount": 0.0}

    category_totals = {}
    for row in month_expenses:
        key = (row.category or "Others").strip() or "Others"
        category_totals[key] = category_totals.get(key, 0.0) + float(row.amount or 0.0)

    category, amount = max(category_totals.items(), key=lambda item: item[1])
    return {"category": category, "amount": round(float(amount), 2)}


def _budget_warning(month_expenses, month_budgets):
    if not month_budgets:
        return {
            "status": "no_budget",
            "message": "No budgets configured for this month.",
            "over_limit_categories": [],
        }

    spent_by_category = {}
    for row in month_expenses:
        key = (row.category or "Others").strip().lower() or "others"
        spent_by_category[key] = spent_by_category.get(key, 0.0) + float(row.amount or 0.0)

    over_limit_categories = []
    for budget in month_budgets:
        category_key = (budget.category or "Others").strip().lower() or "others"
        spent = spent_by_category.get(category_key, 0.0)
        limit_amount = float(budget.limit_amount or 0.0)
        usage = (spent / limit_amount * 100) if limit_amount > 0 else 0
        if limit_amount > 0 and spent > limit_amount:
            over_limit_categories.append(
                {
                    "category": budget.category,
                    "spent": round(spent, 2),
                    "limit": round(limit_amount, 2),
                    "usage_pct": round(usage, 1),
                }
            )

    if over_limit_categories:
        return {
            "status": "warning",
            "message": f"{len(over_limit_categories)} category budget(s) exceeded this month.",
            "over_limit_categories": over_limit_categories,
        }

    return {
        "status": "ok",
        "message": "All tracked category budgets are within limit.",
        "over_limit_categories": [],
    }


def _recurring_subscriptions(month_expenses):
    recurring_rows = [row for row in month_expenses if bool(row.is_recurring)]
    total = sum(float(row.amount or 0.0) for row in recurring_rows)
    names = []
    for row in recurring_rows:
        label = (row.merchant_name or row.notes or row.category or "Subscription").strip()
        names.append(label)

    unique_names = list(dict.fromkeys(names))
    return {
        "count": len(recurring_rows),
        "total_amount": round(total, 2),
        "items": unique_names[:5],
    }


def _unusual_spending_pattern(user_id: int, year: int, month: int):
    month_start = date(year, month, 1)
    trailing_start = month_start - timedelta(days=28)
    rows = (
        Expense.query.filter(
            Expense.user_id == user_id,
            Expense.date >= trailing_start,
            Expense.date <= month_start + timedelta(days=31),
        )
        .order_by(Expense.date.asc())
        .all()
    )

    if len(rows) < 4:
        return {
            "status": "insufficient_data",
            "message": "Not enough recent spending data to detect unusual patterns.",
        }

    recent = rows[-7:]
    baseline = rows[:-7] if len(rows) > 7 else rows[:-3]
    if not baseline:
        return {"status": "normal", "message": "Spending pattern appears stable."}

    recent_avg = sum(float(row.amount or 0.0) for row in recent) / max(len(recent), 1)
    baseline_avg = sum(float(row.amount or 0.0) for row in baseline) / max(len(baseline), 1)

    if baseline_avg > 0 and recent_avg > (baseline_avg * 1.4) and (recent_avg - baseline_avg) >= 200:
        return {
            "status": "alert",
            "message": (
                f"Recent average expense ({recent_avg:.2f}) is significantly above "
                f"baseline ({baseline_avg:.2f})."
            ),
        }

    return {"status": "normal", "message": "No unusual spending spikes detected."}


def _savings_suggestion(total_income, total_expenses, top_category, budget_warning):
    if total_income <= 0:
        return "Start by recording monthly income; then target keeping expenses below 70% of income."

    savings = total_income - total_expenses
    savings_rate = (savings / total_income) * 100 if total_income else 0

    if budget_warning.get("status") == "warning":
        first = budget_warning.get("over_limit_categories", [{}])[0]
        category = first.get("category", "the over-limit category")
        return f"Reduce {category} spends first and move at least 10% of income to savings automatically."

    if top_category.get("amount", 0) > 0:
        return (
            f"Cap {top_category.get('category', 'top category')} spending by 10-15% and "
            "set up an auto-transfer to savings on salary day."
        )

    if savings_rate < 20:
        return "Aim for a 20% savings rate by setting a fixed weekly spending cap."

    return "Savings trend is healthy. Consider routing part of monthly savings to an emergency fund."


def _financial_health_score(total_income, total_expenses, budget_warning, unusual):
    if total_income <= 0:
        return 35

    savings = total_income - total_expenses
    savings_rate = (savings / total_income) * 100 if total_income else 0

    score = 50
    score += min(max(savings_rate, -20), 40) * 0.8

    if budget_warning.get("status") == "warning":
        score -= 15
    elif budget_warning.get("status") == "ok":
        score += 8

    if unusual.get("status") == "alert":
        score -= 12
    elif unusual.get("status") == "normal":
        score += 5

    bounded = max(0, min(100, round(score)))
    return bounded
