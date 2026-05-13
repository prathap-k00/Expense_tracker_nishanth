import { motion } from 'framer-motion'
import { AlertTriangle, Sparkles } from 'lucide-react'
import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts'
import GlassCard from '../ui/GlassCard'
import { formatINR } from '../../currency'

export default function BudgetDeck({ rows, aiTip }) {
  return (
    <div className="space-y-6">
      <GlassCard className="p-5 border border-indigo-500/15">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/15 border border-indigo-400/30">
            <Sparkles className="h-5 w-5 text-indigo-200" />
          </div>
          <div>
            <p className="text-sm font-semibold">AI budget recommendations</p>
            <p className="text-sm text-finance-muted mt-1 leading-relaxed">{aiTip}</p>
          </div>
        </div>
      </GlassCard>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {rows.length === 0 ? (
          <GlassCard className="p-8 text-center text-sm text-finance-muted md:col-span-2 xl:col-span-3">
            No budgets for this month — create envelopes to unlock utilization rings.
          </GlassCard>
        ) : (
          rows.map((row, idx) => {
            const data = [
              { name: 'used', value: Math.min(row.pct, 100) },
              { name: 'free', value: Math.max(0, 100 - row.pct) },
            ]
            const tone = row.over ? '#EF4444' : row.pct > 85 ? '#F59E0B' : '#10B981'
            return (
              <motion.div
                key={row.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04 }}
              >
                <GlassCard className="p-5 h-full flex flex-col gap-4 border border-white/[0.06]">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs uppercase tracking-wide text-finance-muted">{row.category}</p>
                      <p className="text-lg font-semibold mt-1">{formatINR(row.spent)} spent</p>
                    </div>
                    {row.over ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2 py-1 text-[11px] font-semibold text-rose-200">
                        <AlertTriangle className="h-3.5 w-3.5" /> Over
                      </span>
                    ) : (
                      <span className="text-xs text-finance-muted">Cap {formatINR(row.limit)}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="h-24 w-24">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie data={data} dataKey="value" innerRadius={28} outerRadius={40} startAngle={90} endAngle={-270}>
                            <Cell fill={tone} />
                            <Cell fill="rgba(255,255,255,0.08)" />
                          </Pie>
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="flex-1 space-y-2">
                      <div className="flex justify-between text-xs text-finance-muted">
                        <span>Utilization</span>
                        <span>{row.pct}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
                        <motion.div
                          className="h-full rounded-full bg-gradient-primary"
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.min(row.pct, 100)}%` }}
                          transition={{ duration: 0.6, ease: 'easeOut' }}
                        />
                      </div>
                      <p className="text-[11px] text-finance-muted">
                        {row.over
                          ? `Over by ${formatINR(row.spent - row.limit)} — rebalance or shift spends.`
                          : `${formatINR(Math.max(row.limit - row.spent, 0))} breathing room`}
                      </p>
                    </div>
                  </div>
                </GlassCard>
              </motion.div>
            )
          })
        )}
      </div>
    </div>
  )
}
