import BudgetComposer from '../components/budgets/BudgetComposer'
import BudgetDeck from '../components/budgets/BudgetDeck'
import PageHeader from '../components/ui/PageHeader'
import GlassCard from '../components/ui/GlassCard'
import { useFinance } from '../context/FinanceContext'
import { useUiStore } from '../store/uiStore'
import { budgetUsageRows, currentMonthKey } from '../utils/analytics'

export default function BudgetsPage() {
  const { budgets, expenses, summary, addBudget } = useFinance()
  const pushToast = useUiStore((s) => s.pushToast)
  const monthKey = currentMonthKey()
  const rows = budgetUsageRows(budgets, expenses, monthKey)

  return (
    <div className="space-y-10">
      <PageHeader
        title="Budget forge"
        subtitle="Gradient utilization rings, overspend radar, and AI rebalancing tips."
      />

      <BudgetComposer
        onSubmit={async (payload) => {
          await addBudget(payload)
          pushToast({ title: 'Budget saved', message: 'Guardrails synced with analytics.' })
        }}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <GlassCard className="p-5 lg:col-span-2">
          <p className="text-sm font-semibold mb-2">Monthly planner</p>
          <p className="text-sm text-finance-muted mb-4">
            Track envelopes for <span className="text-white font-medium">{monthKey}</span>. Pair numeric caps with AI
            suggestions to avoid leakage.
          </p>
          <div className="grid grid-cols-7 gap-2 text-center text-[11px] text-finance-muted">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
              <span key={d}>{d}</span>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-7 gap-2">
            {Array.from({ length: 28 }).map((_, i) => (
              <div key={i} className="aspect-square rounded-xl border border-white/[0.05] bg-white/[0.03]" />
            ))}
          </div>
        </GlassCard>
        <GlassCard className="p-5 space-y-3 border border-rose-500/15">
          <p className="text-sm font-semibold text-rose-200">Overspending radar</p>
          <p className="text-sm text-finance-muted leading-relaxed">
            {summary.budget_warnings?.message || 'No alerts yet — add budgets to activate warnings.'}
          </p>
          {summary.budget_warnings?.over_limit_categories?.length ? (
            <ul className="text-xs text-rose-100 space-y-2">
              {summary.budget_warnings.over_limit_categories.map((c) => (
                <li key={c.category} className="rounded-xl bg-rose-500/10 border border-rose-400/20 px-3 py-2">
                  {c.category}: {c.usage_pct}% of limit
                </li>
              ))}
            </ul>
          ) : null}
        </GlassCard>
      </div>

      <BudgetDeck rows={rows} aiTip={summary.savings_suggestion} />

      <GlassCard className="p-5">
        <p className="text-sm font-semibold mb-3">Smart analytics</p>
        <p className="text-sm text-finance-muted leading-relaxed">
          Budget utilization cross-checks your expenses for <span className="text-white">{monthKey}</span>. Pair with AI chat
          commands like “Increase Food budget to 12000 for {monthKey}” once backend parsing is expanded.
        </p>
      </GlassCard>
    </div>
  )
}
