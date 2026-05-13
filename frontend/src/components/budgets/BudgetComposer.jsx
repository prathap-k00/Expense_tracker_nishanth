import { PiggyBank, Plus } from 'lucide-react'
import { useState } from 'react'
import Button from '../ui/Button'
import GlassCard from '../ui/GlassCard'

const categories = ['Food', 'Shopping', 'Bills', 'Fuel', 'Travel', 'Entertainment', 'Health', 'Investments', 'Education', 'Others']

export default function BudgetComposer({ onSubmit }) {
  const [form, setForm] = useState({
    month: new Date().toISOString().slice(0, 7),
    category: 'Food',
    limit_amount: '',
  })
  const [loading, setLoading] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    if (!form.limit_amount) return
    setLoading(true)
    try {
      await onSubmit({ ...form, limit_amount: Number(form.limit_amount) })
      setForm((prev) => ({ ...prev, limit_amount: '' }))
    } finally {
      setLoading(false)
    }
  }

  return (
    <GlassCard className="p-6 space-y-4 border border-amber-500/15">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-amber-200/80">Planner</p>
          <h3 className="text-lg font-semibold">Allocate budgets</h3>
        </div>
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/15 border border-amber-400/30">
          <PiggyBank className="h-5 w-5 text-amber-200" />
        </div>
      </div>
      <form className="grid gap-3 md:grid-cols-3" onSubmit={submit}>
        <label className="space-y-1.5 text-xs text-finance-muted md:col-span-1">
          Month
          <input
            type="month"
            className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2.5 text-sm text-white"
            value={form.month}
            onChange={(e) => setForm({ ...form, month: e.target.value })}
          />
        </label>
        <label className="space-y-1.5 text-xs text-finance-muted md:col-span-1">
          Category
          <select
            className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2.5 text-sm text-white"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1.5 text-xs text-finance-muted md:col-span-1">
          Limit (INR)
          <input
            inputMode="decimal"
            className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2.5 text-sm text-white"
            value={form.limit_amount}
            onChange={(e) => setForm({ ...form, limit_amount: e.target.value })}
          />
        </label>
        <div className="md:col-span-3">
          <Button type="submit" className="w-full justify-center gap-2 bg-gradient-to-r from-amber-500 to-orange-500" disabled={loading}>
            <Plus className="h-4 w-4" />
            {loading ? 'Saving…' : 'Create budget'}
          </Button>
        </div>
      </form>
    </GlassCard>
  )
}
