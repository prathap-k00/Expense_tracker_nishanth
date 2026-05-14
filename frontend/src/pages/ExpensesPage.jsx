import { Filter, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import ExpenseAnalytics from '../components/expenses/ExpenseAnalytics'
import ExpenseCard from '../components/expenses/ExpenseCard'
import ExpenseComposer from '../components/expenses/ExpenseComposer'
import PageHeader from '../components/ui/PageHeader'
import GlassCard from '../components/ui/GlassCard'
import { useFinance } from '../context/FinanceContext'
import { useUiStore } from '../store/uiStore'

export default function ExpensesPage() {
  const { expenses, addExpense, updateExpense, deleteExpense } = useFinance()
  const pushToast = useUiStore((s) => s.pushToast)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const [minAmt, setMinAmt] = useState('')
  const [maxAmt, setMaxAmt] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [editingExpense, setEditingExpense] = useState(null)

  const filtered = useMemo(() => {
    return expenses.filter((e) => {
      if (category !== 'all' && e.category !== category) return false
      const q = query.trim().toLowerCase()
      if (q) {
        const haystack = [e.notes, e.category, e.merchant_name, e.payment_method]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
        if (!haystack.includes(q)) return false
      }
      const amt = Number(e.amount || 0)
      if (minAmt.trim() !== '' && !isNaN(minAmt) && amt < Number(minAmt)) return false
      if (maxAmt.trim() !== '' && !isNaN(maxAmt) && amt > Number(maxAmt)) return false
      if (from && String(e.date) < from) return false
      if (to && String(e.date) > to) return false
      return true
    })
  }, [expenses, category, query, minAmt, maxAmt, from, to])

  const handleDelete = async (id) => {
    await deleteExpense(id)
    if (editingExpense?.id === id) setEditingExpense(null)
    pushToast({ title: 'Expense removed', message: 'Ledger refreshed across dashboards.' })
  }

  const handleSave = async (payload) => {
    if (editingExpense) {
      await updateExpense(editingExpense.id, payload)
      setEditingExpense(null)
      pushToast({ title: 'Expense updated', message: 'Dashboards now reflect the changes.' })
      return
    }
    await addExpense(payload)
    pushToast({ title: 'Expense logged', message: 'Synced with AI context memory.' })
  }

  return (
    <div className="space-y-10">
      <PageHeader
        title="Expense intelligence"
        subtitle="Glass composer, cinematic cards, and analytics tuned for rapid capture."
      />

      <div className="grid gap-8 xl:grid-cols-[360px_1fr]">
        <ExpenseComposer
          initialExpense={editingExpense}
          onCancel={() => setEditingExpense(null)}
          onSubmit={handleSave}
        />

        <div className="space-y-6">
          <GlassCard className="p-4 md:p-5 space-y-4">
            <div className="flex flex-col gap-3 md:flex-row md:items-center">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-finance-muted" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search memo, merchant, category…"
                  className="w-full rounded-2xl border border-white/[0.08] bg-white/[0.04] py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-finance-muted focus:border-indigo-400/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/25"
                />
              </div>
              {(query || category !== 'all' || from || to) && (
                <button 
                  onClick={() => {
                    setQuery('')
                    setCategory('all')
                    setFrom('')
                    setTo('')
                  }}
                  className="text-xs font-bold text-rose-400 hover:text-rose-300 transition-colors bg-rose-500/10 px-3 py-1.5 rounded-lg border border-rose-500/20"
                >
                  Clear Filters
                </button>
              )}
              <div className="flex items-center gap-2 text-xs text-finance-muted">
                <Filter className="h-4 w-4" /> Filters apply instantly
              </div>
            </div>

            <div className="grid gap-3 md:grid-cols-3">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2.5 text-sm text-white focus:outline-none focus:ring-1 focus:ring-indigo-500/30"
              >
                <option value="all">All categories</option>
                {Array.from(new Set(expenses.map((e) => e.category))).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <div className="relative">
                <span className="absolute -top-2 left-3 bg-[#11111a] px-1 text-[10px] font-bold text-finance-muted uppercase">From</span>
                <input
                  type="date"
                  value={from}
                  onChange={(e) => setFrom(e.target.value)}
                  className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-indigo-500/30"
                />
              </div>
              <div className="relative">
                <span className="absolute -top-2 left-3 bg-[#11111a] px-1 text-[10px] font-bold text-finance-muted uppercase">To</span>
                <input
                  type="date"
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                  className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-indigo-500/30"
                />
              </div>
            </div>
          </GlassCard>

          <ExpenseAnalytics expenses={expenses} />

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold">Expense deck</p>
              <span className="text-xs text-finance-muted">{filtered.length} shown</span>
            </div>
            {filtered.length === 0 ? (
              <GlassCard className="p-10 text-center space-y-3">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-primary shadow-glow-sm">
                  <Search className="h-7 w-7 text-white" />
                </div>
                <p className="text-lg font-semibold">No expenses match</p>
                <p className="text-sm text-finance-muted">
                  Relax filters or capture your first swipe-ready expense on the left.
                </p>
              </GlassCard>
            ) : (
              <div className="space-y-3">
                {filtered.map((e) => (
                  <ExpenseCard key={e.id} expense={e} onDelete={handleDelete} onEdit={setEditingExpense} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
