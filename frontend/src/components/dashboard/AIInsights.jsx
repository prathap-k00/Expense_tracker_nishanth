import { motion } from 'framer-motion'
import { AlertTriangle, Brain, CreditCard, PiggyBank, ShieldCheck } from 'lucide-react'
import GlassCard from '../ui/GlassCard'

export default function AIInsights({ summary }) {
  const unusual = summary.unusual_spending_pattern || {}
  const budget = summary.budget_warnings || {}
  const recurring = summary.recurring_subscriptions || {}
  const savingsSuggestion = summary.savings_suggestion || 'Add income and expenses to unlock AI suggestions.'
  const health = summary.monthly_financial_health_score ?? 0

  const tiles = [
    {
      title: 'Spending pattern',
      body: unusual.message || 'Patterns will appear once you add more transactions.',
      icon: Brain,
      tone: unusual.status === 'alert' ? 'text-finance-warning' : 'text-indigo-200',
    },
    {
      title: 'Budget radar',
      body: budget.message || 'Configure budgets to activate alerts.',
      icon: AlertTriangle,
      tone: budget.status === 'warning' ? 'text-rose-300' : 'text-emerald-300',
    },
    {
      title: 'Smart savings',
      body: savingsSuggestion,
      icon: PiggyBank,
      tone: 'text-sky-200',
    },
    {
      title: 'Subscriptions',
      body:
        recurring.count > 0
          ? `${recurring.count} recurring · ${recurring.total_amount ? `₹${recurring.total_amount}` : ''}`
          : 'No recurring expenses flagged yet.',
      icon: CreditCard,
      tone: 'text-violet-200',
    },
    {
      title: 'Financial health',
      body: `AI composite score ${health}/100 — tuned for savings rate, budgets, and anomaly signals.`,
      icon: ShieldCheck,
      tone: health >= 75 ? 'text-emerald-300' : health >= 50 ? 'text-amber-300' : 'text-rose-300',
    },
  ]

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {tiles.map((tile, i) => (
        <motion.div
          key={tile.title}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 * i }}
        >
          <GlassCard className="h-full p-5 flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.05] border border-white/[0.06]">
                <tile.icon className={`h-5 w-5 ${tile.tone}`} />
              </div>
              <p className="text-sm font-semibold">{tile.title}</p>
            </div>
            <p className="text-sm leading-relaxed text-finance-muted">{tile.body}</p>
          </GlassCard>
        </motion.div>
      ))}
    </div>
  )
}
