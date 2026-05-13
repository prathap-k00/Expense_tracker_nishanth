import { motion } from 'framer-motion'
import { PiggyBank, TrendingDown, TrendingUp, Wallet, Zap } from 'lucide-react'
import GlassCard from '../ui/GlassCard'
import AnimatedCounter from '../ui/AnimatedCounter'
import { formatINR } from '../../currency'

const cardMotion = {
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
}

export default function SummaryMetricsStrip({
  totalIncome,
  totalExpenses,
  savings,
  investmentsTotal,
  monthlyGrowthPct,
}) {
  const items = [
    {
      label: 'Total income',
      value: totalIncome,
      icon: TrendingUp,
      accent: 'from-emerald-400/20 to-emerald-600/5',
      iconColor: 'text-finance-success',
    },
    {
      label: 'Total expenses',
      value: totalExpenses,
      icon: TrendingDown,
      accent: 'from-rose-400/15 to-rose-600/5',
      iconColor: 'text-finance-danger',
    },
    {
      label: 'Savings',
      value: savings,
      icon: PiggyBank,
      accent: 'from-indigo-400/20 to-violet-600/10',
      iconColor: 'text-indigo-300',
    },
    {
      label: 'Investments',
      value: investmentsTotal,
      icon: Wallet,
      accent: 'from-sky-400/15 to-blue-600/5',
      iconColor: 'text-finance-accent',
    },
    {
      label: 'Monthly growth',
      value: monthlyGrowthPct,
      icon: Zap,
      accent: 'from-amber-400/15 to-orange-600/5',
      iconColor: 'text-finance-warning',
      suffix: '%',
      isPercent: true,
      signedPercent: true,
    },
  ]

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
      {items.map((item, idx) => (
        <motion.div
          key={item.label}
          {...cardMotion}
          transition={{ delay: idx * 0.05 }}
        >
          <GlassCard className="relative overflow-hidden p-5">
            <div
              className={`pointer-events-none absolute -right-6 -top-10 h-28 w-28 rounded-full bg-gradient-to-br ${item.accent} blur-2xl`}
            />
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-finance-muted">{item.label}</p>
                <p className="mt-3 text-2xl font-semibold tracking-tight">
                  {item.isPercent ? (
                    <>
                      {item.signedPercent ? (
                        <AnimatedCounter
                          value={item.value}
                          formatter={(v) => `${v > 0 ? '+' : ''}${v.toFixed(1)}`}
                        />
                      ) : (
                        <AnimatedCounter value={Math.abs(item.value)} formatter={(v) => v.toFixed(1)} />
                      )}
                      <span className="text-lg">{item.suffix}</span>
                    </>
                  ) : (
                    <AnimatedCounter value={item.value} formatter={(v) => formatINR(v)} />
                  )}
                </p>
                {!item.isPercent ? (
                  <p className="mt-1 text-[11px] text-finance-muted">Month to date</p>
                ) : (
                  <p className="mt-1 text-[11px] text-finance-muted">vs last month savings</p>
                )}
              </div>
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-2xl border border-white/[0.06] bg-white/[0.04] ${item.iconColor}`}
              >
                <item.icon className="h-5 w-5" />
              </div>
            </div>
          </GlassCard>
        </motion.div>
      ))}
    </div>
  )
}
