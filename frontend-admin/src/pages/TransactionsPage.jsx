import { useQuery } from '@tanstack/react-query'
import { AlertTriangle, Filter } from 'lucide-react'
import { useState } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import client from '../api/adminClient'
import GlassCard from '../components/ui/GlassCard'
import { Skeleton } from '../components/ui/Skeleton'
import { cn } from '../lib/cn'

export default function TransactionsPage() {
  const [page, setPage] = useState(1)
  const [type, setType] = useState('all')
  const [category, setCategory] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['admin-tx', page, type, category],
    queryFn: async () => {
      const { data: d } = await client.get('/transactions', { params: { page, per_page: 12, type, category } })
      return d
    },
  })

  if (isLoading || !data) return <Skeleton className="h-[480px] rounded-2xl" />

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Transaction monitor</h1>
        <p className="text-sm text-admin-muted mt-1">Unified ledger across income & expenses with fraud heuristics.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <GlassCard className="p-5 lg:col-span-2 h-72">
          <p className="text-sm font-semibold mb-3">Top spending categories</p>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.top_categories || []}>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <YAxis tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <Tooltip contentStyle={{ background: '#111827', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12 }} />
              <Bar dataKey="value" fill="#F97316" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </GlassCard>
        <GlassCard className="p-5 border border-amber-500/20 bg-amber-500/5">
          <div className="flex items-center gap-2 text-amber-200 text-sm font-semibold mb-2">
            <AlertTriangle className="h-4 w-4" /> Fraud watch
          </div>
          <p className="text-xs text-admin-muted leading-relaxed">
            Velocity checks and duplicate merchant clustering will surface here when risk engine is connected.
          </p>
        </GlassCard>
      </div>

      <GlassCard className="p-4 flex flex-wrap gap-3 items-center">
        <Filter className="h-4 w-4 text-admin-muted" />
        <select className="rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2 text-sm" value={type} onChange={(e) => { setType(e.target.value); setPage(1) }}>
          <option value="all">All types</option>
          <option value="expense">Expenses</option>
          <option value="income">Income</option>
        </select>
        <input
          className="rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2 text-sm flex-1 min-w-[160px]"
          placeholder="Category contains…"
          value={category}
          onChange={(e) => {
            setCategory(e.target.value)
            setPage(1)
          }}
        />
      </GlassCard>

      <GlassCard className="overflow-hidden">
        <div className="overflow-x-auto scrollbar-thin">
          <table className="w-full text-sm min-w-[800px]">
            <thead>
              <tr className="border-b border-white/[0.08] text-left text-xs uppercase text-admin-muted">
                <th className="p-3">Type</th>
                <th className="p-3">User</th>
                <th className="p-3">Category</th>
                <th className="p-3">Date</th>
                <th className="p-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {data.items?.map((row) => (
                <tr key={row.id} className="border-b border-white/[0.04] hover:bg-white/[0.02]">
                  <td className="p-3 capitalize">{row.type}</td>
                  <td className="p-3 text-xs text-admin-muted">{row.user_email}</td>
                  <td className="p-3">{row.category}</td>
                  <td className="p-3 text-xs">{row.date}</td>
                  <td className={cn('p-3 text-right font-medium tabular-nums', row.type === 'income' ? 'text-emerald-300' : 'text-rose-300')}>
                    {row.type === 'income' ? '+' : '-'}₹{Number(row.amount).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex justify-between items-center px-4 py-3 text-xs text-admin-muted border-t border-white/[0.06]">
          <span>
            {data.total} records · page {page}
          </span>
          <div className="flex gap-2">
            <button type="button" className="px-3 py-1 rounded-lg border border-white/[0.08] disabled:opacity-40" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
              Prev
            </button>
            <button
              type="button"
              className="px-3 py-1 rounded-lg border border-white/[0.08] disabled:opacity-40"
              disabled={page * 12 >= data.total}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </button>
          </div>
        </div>
      </GlassCard>
    </div>
  )
}
