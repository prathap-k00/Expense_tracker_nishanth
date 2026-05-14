import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import GlassCard from '../ui/GlassCard'
import { aggregateCategoryPie, currentMonthKey, dailySpendingSeries } from '../../utils/analytics'
import { formatINR } from '../../currency'

export default function ExpenseAnalytics({ expenses }) {
  const monthKey = currentMonthKey()
  const trend = dailySpendingSeries(expenses, monthKey)
  const pie = aggregateCategoryPie(expenses, monthKey)

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <GlassCard className="p-5 h-72">
        <p className="text-sm font-semibold mb-1">Burn trajectory</p>
        <p className="text-xs text-finance-muted mb-3">Daily expense cadence · month</p>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={trend}>
            <defs>
              <linearGradient id="expBurn" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fb7185" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#fb7185" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
            <XAxis dataKey="day" stroke="#9CA3AF" tick={{ fontSize: 11 }} />
            <YAxis stroke="#9CA3AF" tick={{ fontSize: 11 }} />
            <Tooltip
              contentStyle={{
                background: '#111827',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '12px',
              }}
              itemStyle={{ color: '#fff' }}
              labelStyle={{ color: '#fff' }}
              formatter={(v) => formatINR(v)}
            />
            <Area type="monotone" dataKey="total" stroke="#fb7185" strokeWidth={2} fill="url(#expBurn)" />
          </AreaChart>
        </ResponsiveContainer>
      </GlassCard>

      <GlassCard className="p-5">
        <p className="text-sm font-semibold mb-1">Top lanes</p>
        <p className="text-xs text-finance-muted mb-4">Category mix · MTD</p>
        <div className="space-y-3">
          {pie.length === 0 ? (
            <p className="text-sm text-finance-muted">No expenses yet.</p>
          ) : (
            pie
              .sort((a, b) => b.value - a.value)
              .slice(0, 5)
              .map((row) => (
                <div key={row.name} className="flex items-center gap-3">
                  <div className="flex-1">
                    <div className="flex justify-between text-xs mb-1">
                      <span>{row.name}</span>
                      <span className="text-finance-muted">{formatINR(row.value)}</span>
                    </div>
                    <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-primary"
                        style={{
                          width: `${Math.min(100, (row.value / pie.reduce((s, p) => s + p.value, 0)) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))
          )}
        </div>
      </GlassCard>
    </div>
  )
}
