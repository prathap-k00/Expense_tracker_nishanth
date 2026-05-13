import { motion } from 'framer-motion'
import * as Icons from 'lucide-react'
import GlassCard from '../ui/GlassCard'
import { formatINR } from '../../currency'

const CATEGORY_ICON = {
  Food: Icons.UtensilsCrossed,
  Shopping: Icons.ShoppingBag,
  Bills: Icons.Receipt,
  Fuel: Icons.Fuel,
  Travel: Icons.Plane,
  Entertainment: Icons.Clapperboard,
  Health: Icons.HeartPulse,
  Investments: Icons.LineChart,
  Education: Icons.GraduationCap,
  Others: Icons.CircleDot,
}

export default function RecentTransactions({ expenses }) {
  const rows = [...expenses]
    .sort((a, b) => String(b.date).localeCompare(String(a.date)))
    .slice(0, 6)

  return (
    <GlassCard className="p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold">Recent expenses</p>
          <p className="text-xs text-finance-muted">Latest outflows</p>
        </div>
      </div>
      <div className="space-y-2">
        {rows.length === 0 ? (
          <p className="text-sm text-finance-muted py-8 text-center">No expenses yet — add your first card.</p>
        ) : (
          rows.map((e, idx) => {
            const Icon = CATEGORY_ICON[e.category] || Icons.CreditCard
            return (
              <motion.div
                key={e.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.04 }}
                whileHover={{ scale: 1.01 }}
                className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.03] px-3 py-2.5"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500/30 to-violet-600/20 text-white">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{e.category}</p>
                  <p className="text-xs text-finance-muted truncate">{e.notes || e.date}</p>
                </div>
                <span className="text-sm font-semibold text-rose-300">-{formatINR(e.amount)}</span>
              </motion.div>
            )
          })
        )}
      </div>
    </GlassCard>
  )
}
