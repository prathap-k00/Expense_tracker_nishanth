import { motion } from 'framer-motion'
import * as Icons from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import Button from '../ui/Button'
import GlassCard from '../ui/GlassCard'
import { cn } from '../../lib/cn'

const categories = [
  'Food',
  'Shopping',
  'Bills',
  'Fuel',
  'Travel',
  'Entertainment',
  'Health',
  'Investments',
  'Education',
  'Others',
]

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

const emptyForm = {
  amount: '',
  category: 'Food',
  date: new Date().toISOString().slice(0, 10),
  notes: '',
  is_recurring: false,
}

function expenseToForm(expense) {
  if (!expense) return { ...emptyForm, date: new Date().toISOString().slice(0, 10) }
  return {
    amount: String(expense.amount ?? ''),
    category: expense.category || 'Food',
    date: String(expense.date || new Date().toISOString().slice(0, 10)).slice(0, 10),
    notes: expense.notes || '',
    is_recurring: Boolean(expense.is_recurring),
  }
}

export default function ExpenseComposer({ initialExpense, onCancel, onSubmit }) {
  const isEditing = Boolean(initialExpense)
  const [form, setForm] = useState(() => expenseToForm(initialExpense))
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    setForm(expenseToForm(initialExpense))
  }, [initialExpense])

  const chips = useMemo(() => {
    if (form.category && !categories.includes(form.category)) {
      return [form.category, ...categories]
    }
    return categories
  }, [form.category])

  const resetForm = () => {
    setForm(expenseToForm(initialExpense))
  }

  const submit = async (e) => {
    e.preventDefault()
    if (!form.amount) return
    setLoading(true)
    try {
      await onSubmit({
        ...form,
        amount: Number(form.amount),
        is_recurring: Boolean(form.is_recurring),
      })
      if (isEditing) {
        onCancel?.()
      } else {
        setForm(expenseToForm(null))
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <motion.div layout className="lg:sticky lg:top-24">
      <GlassCard className="p-6 space-y-5 border border-indigo-500/15 shadow-glow-sm">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-indigo-200/80">
              {isEditing ? 'Update' : 'Capture'}
            </p>
            <h3 className="text-lg font-semibold">{isEditing ? 'Edit expense' : 'Floating expense composer'}</h3>
          </div>
          <div className="hidden sm:flex h-11 w-11 items-center justify-center rounded-2xl bg-white/[0.06] border border-white/[0.08]">
            {isEditing ? (
              <Icons.Pencil className="h-5 w-5 text-indigo-200" />
            ) : (
              <Icons.Sparkles className="h-5 w-5 text-indigo-200" />
            )}
          </div>
        </div>

        <form className="space-y-4" onSubmit={submit}>
          <div className="grid gap-3 md:grid-cols-2">
            <label className="space-y-1.5 text-xs text-finance-muted">
              Amount (INR)
              <input
                inputMode="decimal"
                className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2.5 text-sm text-white focus:border-indigo-400/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/25"
                placeholder="Rs 0.00"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
              />
            </label>
            <label className="space-y-1.5 text-xs text-finance-muted">
              Date
              <input
                type="date"
                className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2.5 text-sm text-white focus:border-indigo-400/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/25"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
            </label>
          </div>

          <div className="space-y-2">
            <p className="text-xs text-finance-muted">Category</p>
            <div className="flex flex-wrap gap-2">
              {chips.map((c) => {
                const Icon = CATEGORY_ICON[c] || Icons.CircleDot
                const active = form.category === c
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setForm({ ...form, category: c })}
                    className={cn(
                      'inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-all',
                      active
                        ? 'border-indigo-400/50 bg-indigo-500/15 text-white shadow-glow-sm'
                        : 'border-white/[0.08] bg-white/[0.03] text-finance-muted hover:border-white/[0.14]'
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {c}
                  </button>
                )
              })}
            </div>
          </div>

          <label className="space-y-1.5 text-xs text-finance-muted block">
            Notes
            <input
              className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2.5 text-sm text-white focus:border-indigo-400/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/25"
              placeholder="Merchant, memo, or tags"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </label>

          <label className="flex items-center gap-2 text-xs text-finance-muted">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-white/[0.2] bg-transparent"
              checked={form.is_recurring}
              onChange={(e) => setForm({ ...form, is_recurring: e.target.checked })}
            />
            Recurring subscription / bill
          </label>

          <div className="flex gap-2">
            {isEditing ? (
              <Button type="button" variant="ghost" className="flex-1 justify-center" onClick={onCancel}>
                Cancel
              </Button>
            ) : (
              <Button type="button" variant="ghost" className="flex-1 justify-center" onClick={resetForm}>
                Clear
              </Button>
            )}
            <Button type="submit" className="flex-1 justify-center gap-2" disabled={loading}>
              {isEditing ? <Icons.Save className="h-4 w-4" /> : <Icons.Plus className="h-4 w-4" />}
              {loading ? 'Saving...' : isEditing ? 'Save changes' : 'Add expense'}
            </Button>
          </div>
        </form>
      </GlassCard>
    </motion.div>
  )
}
