import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import GlassCard from '../ui/GlassCard'
import { aggregateByMonth, incomeBySource } from '../../utils/analytics'
import { formatINR } from '../../currency'

export default function IncomeCharts({ income, expenses }) {
  const months = aggregateByMonth(expenses, income)
    .slice(-6)
    .map((r) => ({
      ...r,
      label: new Date(`${r.month}-01`).toLocaleString('en-IN', { month: 'short' }),
    }))
  const sources = incomeBySource(income)

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <GlassCard className="p-5 h-80">
        <p className="text-sm font-semibold mb-1">Monthly income pulse</p>
        <p className="text-xs text-finance-muted mb-3">Last 6 buckets</p>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={months.map((r) => ({ label: r.label, income: Math.round(r.income) }))}>
            <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
            <XAxis dataKey="label" stroke="#9CA3AF" tick={{ fontSize: 11 }} />
            <YAxis stroke="#9CA3AF" tick={{ fontSize: 11 }} />
            <Tooltip
              contentStyle={{
                background: '#111827',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '12px',
              }}
              formatter={(v) => formatINR(v)}
            />
            <Legend />
            <Bar dataKey="income" fill="#34D399" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </GlassCard>

      <GlassCard className="p-5">
        <p className="text-sm font-semibold mb-1">Sources</p>
        <p className="text-xs text-finance-muted mb-4">Composition</p>
        <div className="space-y-3">
          {sources.length === 0 ? (
            <p className="text-sm text-finance-muted">Add income to see sources.</p>
          ) : (
            sources.map((s) => (
              <div key={s.name} className="flex items-center justify-between text-sm">
                <span>{s.name}</span>
                <span className="text-emerald-300 font-semibold">{formatINR(s.value)}</span>
              </div>
            ))
          )}
        </div>
      </GlassCard>
    </div>
  )
}
