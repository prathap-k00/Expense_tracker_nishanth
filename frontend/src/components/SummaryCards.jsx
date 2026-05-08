import { formatINR } from '../currency'
import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

export default function SummaryCards({ summary }) {
  const cards = [
    ['Total Income', summary.total_income],
    ['Total Expenses', summary.total_expenses],
    ['Savings', summary.savings],
  ]
  const topCategory = summary.top_expense_category || { category: 'N/A', amount: 0 }
  const budgetWarnings = summary.budget_warnings || { message: 'No budget insights yet.', over_limit_categories: [] }
  const unusualPattern = summary.unusual_spending_pattern || { message: 'No unusual spending insights yet.' }
  const recurring = summary.recurring_subscriptions || { count: 0, total_amount: 0, items: [] }
  const healthScore = typeof summary.monthly_financial_health_score === 'number' ? summary.monthly_financial_health_score : 0
  const healthTone = healthScore >= 75 ? 'text-emerald-400' : healthScore >= 50 ? 'text-amber-300' : 'text-rose-400'
  const spendVsSaveData = [
    { name: 'Spent', value: Number(summary.total_expenses || 0) },
    { name: 'Saved', value: Math.max(Number(summary.savings || 0), 0) },
  ]
  const budgetUsageData = (budgetWarnings.over_limit_categories || []).map((row) => ({
    category: row.category,
    usage: Number(row.usage_pct || 0),
  }))
  const healthGaugeData = [
    { name: 'Health', value: Math.max(0, Math.min(100, healthScore)) },
    { name: 'Remaining', value: 100 - Math.max(0, Math.min(100, healthScore)) },
  ]

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {cards.map(([label, value]) => (
          <div key={label} className="bg-slate-800 p-4 rounded-lg">
            <p className="text-sm text-slate-400">{label}</p>
            <p className="text-2xl font-semibold">{formatINR(value)}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-slate-800 p-4 rounded-lg">
          <p className="text-sm text-slate-400">Spending Summary</p>
          <p className="mt-2 text-sm">{summary.spending_summary || 'No spending summary available.'}</p>
        </div>

        <div className="bg-slate-800 p-4 rounded-lg">
          <p className="text-sm text-slate-400">Top Expense Category</p>
          <p className="mt-2 text-lg font-semibold">{topCategory.category}</p>
          <p className="text-sm text-slate-300">{formatINR(topCategory.amount || 0)}</p>
        </div>

        <div className="bg-slate-800 p-4 rounded-lg">
          <p className="text-sm text-slate-400">Unusual Spending Pattern</p>
          <p className="mt-2 text-sm">{unusualPattern.message}</p>
        </div>

        <div className="bg-slate-800 p-4 rounded-lg">
          <p className="text-sm text-slate-400">Budget Warnings</p>
          <p className="mt-2 text-sm">{budgetWarnings.message}</p>
          {budgetWarnings.over_limit_categories?.length > 0 && (
            <p className="text-xs text-rose-300 mt-2">
              {budgetWarnings.over_limit_categories
                .map((row) => `${row.category}: ${row.usage_pct}%`)
                .join(' | ')}
            </p>
          )}
        </div>

        <div className="bg-slate-800 p-4 rounded-lg">
          <p className="text-sm text-slate-400">Savings Suggestion</p>
          <p className="mt-2 text-sm">{summary.savings_suggestion || 'No suggestion available yet.'}</p>
        </div>

        <div className="bg-slate-800 p-4 rounded-lg">
          <p className="text-sm text-slate-400">Recurring Subscriptions</p>
          <p className="mt-2 text-sm">
            {recurring.count} recurring payment(s), total {formatINR(recurring.total_amount || 0)}
          </p>
          {recurring.items?.length > 0 && (
            <p className="text-xs text-slate-300 mt-2">{recurring.items.join(', ')}</p>
          )}
        </div>
      </div>

      <div className="bg-slate-800 p-4 rounded-lg">
        <p className="text-sm text-slate-400">Monthly Financial Health Score</p>
        <p className={`mt-2 text-3xl font-semibold ${healthTone}`}>{healthScore}/100</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-slate-800 p-4 rounded-lg h-72">
          <p className="text-sm text-slate-400 mb-3">Spending vs Savings</p>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={spendVsSaveData} dataKey="value" nameKey="name" outerRadius={90}>
                <Cell fill="#f97316" />
                <Cell fill="#10b981" />
              </Pie>
              <Tooltip formatter={(value) => formatINR(value)} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-slate-800 p-4 rounded-lg h-72">
          <p className="text-sm text-slate-400 mb-3">Budget Usage Warnings</p>
          {budgetUsageData.length === 0 ? (
            <p className="text-sm text-slate-300 mt-8">No over-budget categories this month.</p>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={budgetUsageData}>
                <XAxis dataKey="category" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip />
                <Bar dataKey="usage" fill="#f43f5e" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="bg-slate-800 p-4 rounded-lg h-72">
          <p className="text-sm text-slate-400 mb-3">Financial Health Gauge</p>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={healthGaugeData}
                dataKey="value"
                nameKey="name"
                startAngle={180}
                endAngle={0}
                innerRadius={65}
                outerRadius={95}
              >
                <Cell fill={healthScore >= 75 ? '#10b981' : healthScore >= 50 ? '#f59e0b' : '#ef4444'} />
                <Cell fill="#1e293b" />
              </Pie>
              <Tooltip formatter={(value) => `${value}%`} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
