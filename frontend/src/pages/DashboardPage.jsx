import { useEffect, useMemo, useState } from 'react'
import AIInsights from '../components/dashboard/AIInsights'
import {
  CategoryPieChart,
  IncomeExpenseBars,
  SavingsGrowthLine,
  SpendingTrendChart,
} from '../components/dashboard/DashboardCharts'
import FinancialHealthGauge from '../components/dashboard/FinancialHealthGauge'
import QuickActions from '../components/dashboard/QuickActions'
import RecentTransactions from '../components/dashboard/RecentTransactions'
import SummaryMetricsStrip from '../components/dashboard/SummaryMetricsStrip'
import PageHeader from '../components/ui/PageHeader'
import { SkeletonCard } from '../components/ui/Skeleton'
import { useFinance } from '../context/FinanceContext'
import {
  aggregateByMonth,
  aggregateCategoryPie,
  currentMonthKey,
  dailySpendingSeries,
} from '../utils/analytics'

function formatMonthLabel(key) {
  const [y, m] = key.split('-').map(Number)
  return new Date(y, m - 1, 1).toLocaleString('en-IN', { month: 'short' })
}

export default function DashboardPage() {
  const { expenses, income, summary, refreshSummary } = useFinance()
  const [ready, setReady] = useState(false)

  useEffect(() => {
    refreshSummary()
      .catch(() => {})
      .finally(() => setReady(true))
  }, [refreshSummary])

  const monthKey = currentMonthKey()

  const investmentsTotal = useMemo(() => {
    return expenses
      .filter((e) => (e.date || '').startsWith(monthKey) && e.category === 'Investments')
      .reduce((acc, e) => acc + Number(e.amount || 0), 0)
  }, [expenses, monthKey])

  const monthlySeries = useMemo(() => aggregateByMonth(expenses, income), [expenses, income])

  const monthlyGrowthPct = useMemo(() => {
    if (monthlySeries.length < 2) return 0
    const last = monthlySeries[monthlySeries.length - 1]
    const prev = monthlySeries[monthlySeries.length - 2]
    const delta = last.savings - prev.savings
    const base = Math.abs(prev.savings)
    if (base < 1) return delta >= 0 ? 100 : -100
    return (delta / base) * 100
  }, [monthlySeries])

  const trendData = useMemo(() => dailySpendingSeries(expenses, monthKey), [expenses, monthKey])

  const pieData = useMemo(() => aggregateCategoryPie(expenses, monthKey), [expenses, monthKey])

  const barSeries = useMemo(() => {
    return monthlySeries.slice(-6).map((row) => ({
      month: formatMonthLabel(row.month),
      income: Math.round(row.income),
      expense: Math.round(row.expense),
    }))
  }, [monthlySeries])

  const savingsSeries = useMemo(() => {
    return monthlySeries.slice(-6).map((row) => ({
      month: formatMonthLabel(row.month),
      savings: Math.round(row.savings),
    }))
  }, [monthlySeries])

  if (!ready) {
    return (
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </div>
    )
  }

  return (
    <div className="space-y-10">
      <PageHeader
        title="Mission control"
        subtitle="Glass dashboards, live charts, and AI signals tuned to your FinanceOS workspace."
        action={<QuickActions />}
      />

      <SummaryMetricsStrip
        totalIncome={summary.total_income || 0}
        totalExpenses={summary.total_expenses || 0}
        savings={summary.savings || 0}
        investmentsTotal={investmentsTotal}
        monthlyGrowthPct={monthlyGrowthPct}
      />

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2 space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <SpendingTrendChart data={trendData} />
            <CategoryPieChart data={pieData} />
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <IncomeExpenseBars data={barSeries} />
            <SavingsGrowthLine data={savingsSeries} />
          </div>
        </div>
        <div className="space-y-6">
          <FinancialHealthGauge
            score={summary.monthly_financial_health_score || 0}
            insight={summary.spending_summary}
          />
          <RecentTransactions expenses={expenses} />
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold">AI insight deck</h2>
            <p className="text-sm text-finance-muted">Generated from your ledger + budget guardrails.</p>
          </div>
        </div>
        <AIInsights summary={summary} />
      </div>
    </div>
  )
}
