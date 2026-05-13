import { motion } from 'framer-motion'
import { Landmark, Plus, Sparkles } from 'lucide-react'
import { useState } from 'react'
import Button from '../ui/Button'
import GlassCard from '../ui/GlassCard'

export default function IncomeComposer({ onSubmit }) {
  const [form, setForm] = useState({
    amount: '',
    source: 'Salary',
    date: new Date().toISOString().slice(0, 10),
    notes: '',
    recurring: true,
  })
  const [loading, setLoading] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    if (!form.amount) return
    setLoading(true)
    try {
      await onSubmit({ ...form, amount: Number(form.amount) })
      setForm((prev) => ({ ...prev, amount: '', notes: '' }))
    } finally {
      setLoading(false)
    }
  }

  return (
    <motion.div layout className="lg:sticky lg:top-24">
      <GlassCard className="p-6 space-y-5 border border-emerald-500/15">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-emerald-200/80">Inflow</p>
            <h3 className="text-lg font-semibold">Income capture</h3>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500/15 border border-emerald-400/30">
            <Landmark className="h-5 w-5 text-emerald-200" />
          </div>
        </div>
        <form className="space-y-4" onSubmit={submit}>
          <label className="space-y-1.5 text-xs text-finance-muted">
            Amount (INR)
            <input
              inputMode="decimal"
              className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2.5 text-sm text-white focus:border-emerald-400/40 focus:outline-none focus:ring-2 focus:ring-emerald-500/25"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
            />
          </label>
          <label className="space-y-1.5 text-xs text-finance-muted">
            Source
            <input
              className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2.5 text-sm text-white focus:border-emerald-400/40 focus:outline-none focus:ring-2 focus:ring-emerald-500/25"
              value={form.source}
              onChange={(e) => setForm({ ...form, source: e.target.value })}
            />
          </label>
          <label className="space-y-1.5 text-xs text-finance-muted">
            Date
            <input
              type="date"
              className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2.5 text-sm text-white focus:border-emerald-400/40 focus:outline-none focus:ring-2 focus:ring-emerald-500/25"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
          </label>
          <label className="space-y-1.5 text-xs text-finance-muted">
            Notes
            <input
              className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2.5 text-sm text-white focus:border-emerald-400/40 focus:outline-none focus:ring-2 focus:ring-emerald-500/25"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </label>
          <label className="flex items-center gap-2 text-xs text-finance-muted">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-white/[0.2]"
              checked={form.recurring}
              onChange={(e) => setForm({ ...form, recurring: e.target.checked })}
            />
            Recurring income stream
          </label>
          <Button type="submit" className="w-full justify-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-500 shadow-glow-sm" disabled={loading}>
            <Plus className="h-4 w-4" />
            {loading ? 'Saving…' : 'Add income'}
          </Button>
          <p className="text-[11px] text-finance-muted flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5 text-emerald-300" />
            Appears instantly on dashboard + AI memory.
          </p>
        </form>
      </GlassCard>
    </motion.div>
  )
}
