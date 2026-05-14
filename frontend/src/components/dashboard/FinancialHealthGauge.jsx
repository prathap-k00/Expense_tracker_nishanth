import { motion } from 'framer-motion'
import GlassCard from '../ui/GlassCard'

export default function FinancialHealthGauge({ score = 0, insight }) {
  const bounded = Math.max(0, Math.min(100, score))
  const color =
    bounded >= 75 ? '#10B981' : bounded >= 50 ? '#F59E0B' : '#EF4444'
  const label =
    bounded >= 75 ? 'Excellent' : bounded >= 50 ? 'Moderate' : 'Needs work'

  // Arc calculation for SVG
  const radius = 40
  const circumference = Math.PI * radius // half-circle
  const filled = (bounded / 100) * circumference

  return (
    <GlassCard className="p-5">
      <div className="flex items-center gap-4">
        {/* Compact half-circle gauge */}
        <div className="relative h-20 w-20 shrink-0">
          <svg viewBox="0 0 100 56" className="w-full h-full">
            {/* Background arc */}
            <path
              d="M 10 50 A 40 40 0 0 1 90 50"
              fill="none"
              stroke="rgba(255,255,255,0.06)"
              strokeWidth="8"
              strokeLinecap="round"
            />
            {/* Filled arc */}
            <path
              d="M 10 50 A 40 40 0 0 1 90 50"
              fill="none"
              stroke={color}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={`${filled} ${circumference}`}
              className="transition-all duration-700"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-end pb-0.5">
            <motion.span
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-xl font-bold leading-none"
              style={{ color }}
            >
              {bounded}
            </motion.span>
            <span className="text-[8px] uppercase tracking-wider text-finance-muted">{label}</span>
          </div>
        </div>

        {/* Text */}
        <div className="flex-1 min-w-0 space-y-1">
          <p className="text-sm font-semibold">Financial health</p>
          <p className="text-xs text-finance-muted leading-relaxed line-clamp-3">
            {insight ||
              'AI score based on savings rate, budget adherence, and anomaly detection.'}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {['Balances', 'Budgets', 'Signals'].map((chip) => (
              <span
                key={chip}
                className="rounded-full border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 text-[10px] text-finance-muted"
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
