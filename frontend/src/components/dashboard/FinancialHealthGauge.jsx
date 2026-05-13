import { motion } from 'framer-motion'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import GlassCard from '../ui/GlassCard'

export default function FinancialHealthGauge({ score = 0, insight }) {
  const bounded = Math.max(0, Math.min(100, score))
  const data = [
    { name: 'score', value: bounded },
    { name: 'rest', value: 100 - bounded },
  ]
  const color =
    bounded >= 75 ? '#10B981' : bounded >= 50 ? '#F59E0B' : '#EF4444'

  return (
    <GlassCard className="p-5 h-full">
      <div className="flex flex-col lg:flex-row gap-6 items-center">
        <div className="relative h-52 w-52">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                startAngle={180}
                endAngle={0}
                innerRadius={62}
                outerRadius={86}
                stroke="none"
              >
                <Cell fill={color} />
                <Cell fill="rgba(255,255,255,0.06)" />
              </Pie>
              <Tooltip formatter={(v) => `${v}%`} />
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-end pb-4">
            <motion.span
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-4xl font-semibold"
              style={{ color }}
            >
              {bounded}
            </motion.span>
            <span className="text-xs uppercase tracking-wide text-finance-muted">Health score</span>
          </div>
        </div>
        <div className="flex-1 space-y-3">
          <p className="text-sm font-semibold">AI financial pulse</p>
          <p className="text-sm text-finance-muted leading-relaxed">
            {insight ||
              'Scores react to savings rate, budget adherence, and anomaly detection across your workspace.'}
          </p>
          <div className="flex flex-wrap gap-2">
            {['Balances', 'Budgets', 'Signals'].map((chip) => (
              <span
                key={chip}
                className="rounded-full border border-white/[0.08] bg-white/[0.04] px-3 py-1 text-[11px] text-finance-muted"
              >
                {chip}
              </span>
            ))}
          </div>
        </div>
      </div>
    </GlassCard>
  )
}
