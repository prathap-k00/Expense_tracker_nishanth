import { motion } from 'framer-motion'
import * as Icons from 'lucide-react'
import { Trash2 } from 'lucide-react'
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

function formatDisplayDate(value) {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

export default function ExpenseCard({ expense, onDelete }) {
  const Icon = CATEGORY_ICON[expense.category] || Icons.CreditCard

  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/[0.06]">
      <div className="absolute inset-y-0 right-0 z-0 flex w-28 items-center justify-center bg-gradient-to-l from-rose-600/85 to-rose-500/40">
        <button
          type="button"
          className="flex flex-col items-center gap-1 text-xs font-semibold text-white"
          onClick={() => onDelete(expense.id)}
        >
          <Trash2 className="h-5 w-5" />
          Delete
        </button>
      </div>

      <motion.div
        drag="x"
        dragConstraints={{ left: -112, right: 0 }}
        dragElastic={0.08}
        className="relative z-10 flex items-center gap-3 bg-finance-card/95 px-4 py-3 backdrop-blur-xl border border-white/[0.04]"
        whileHover={{ scale: 1.005 }}
      >
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500/35 to-violet-600/25 text-white shadow-inner">
          <Icon className="h-5 w-5" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <p className="text-sm font-semibold truncate">{expense.category}</p>
            {expense.is_recurring ? (
              <span className="rounded-full bg-white/[0.06] px-2 py-0.5 text-[10px] uppercase tracking-wide text-finance-muted">
                Recurring
              </span>
            ) : null}
          </div>
          <p className="text-xs text-finance-muted truncate">{expense.notes || 'No notes'}</p>
          <p className="text-[11px] text-finance-muted mt-0.5">{formatDisplayDate(expense.date)}</p>
        </div>
        <div className="text-right">
          <p className="text-sm font-semibold text-rose-300">{formatINR(expense.amount)}</p>
          <p className="text-[11px] text-finance-muted">Debit</p>
        </div>
      </motion.div>
    </div>
  )
}
