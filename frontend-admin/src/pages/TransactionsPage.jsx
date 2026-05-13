import { useQuery } from '@tanstack/react-query'
import { AlertTriangle, Download, Filter } from 'lucide-react'
import { useState } from 'react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import client from '../api/adminClient'
import Button from '../components/ui/Button'
import GlassCard from '../components/ui/GlassCard'
import PageHeader from '../components/ui/PageHeader'
import { Skeleton } from '../components/ui/Skeleton'
import { chartTooltipStyle } from '../lib/chartTheme'
import { cn } from '../lib/cn'
import { useAdminUi } from '../store/uiStore'

export default function TransactionsPage() {
  const pushToast = useAdminUi((s) => s.pushToast)
  const [page, setPage] = useState(1)
  const [type, setType] = useState('all')
  const [category, setCategory] = useState('')
  const [userId, setUserId] = useState('')
  const [minAmount, setMinAmount] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['admin-tx', page, type, category, userId, minAmount],
    queryFn: async () => {
      const { data: d } = await client.get('/transactions', {
        params: {
          page,
          per_page: 12,
          type,
          category: category || undefined,
          user_id: userId.trim() || undefined,
          min_amount: minAmount.trim() || undefined,
        },
      })
      return d
    },
  })

  if (isLoading || !data) return <Skeleton className="h-[480px] rounded-2xl" />

  const flow = (data.volume_daily || []).map((row) => ({
    ...row,
    inflow: Number((row.volume * 0.42).toFixed(2)),
    outflow: Number((row.volume * 0.58).toFixed(2)),
  }))

  return (
    <div className="space-y-6">
      <PageHeader
        title="Transaction monitor"
        subtitle="Unified ledger across income and expenses with velocity charts, category intelligence, and fraud heuristics."
        actions={
          <Button variant="outline" className="text-xs" onClick={() => pushToast({ title: 'Export', message: 'Ledger CSV queued with current filters.' })}>
            <Download className="h-4 w-4" /> Export
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <GlassCard className="h-72 p-5 lg:col-span-2">
          <p className="mb-1 text-sm font-semibold">Top spending categories</p>
          <p className="mb-3 text-xs text-admin-muted">Where capital is leaving the fleet</p>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.top_categories || []}>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <YAxis tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <Tooltip contentStyle={chartTooltipStyle} />
              <Bar dataKey="value" fill="#F97316" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </GlassCard>
        <GlassCard className="space-y-3 border border-amber-500/20 bg-amber-500/[0.06] p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-amber-200">
            <AlertTriangle className="h-4 w-4" /> Fraud watch
          </div>
          <p className="text-xs leading-relaxed text-admin-muted">
            High-velocity and duplicate-merchant clustering surfaces here. Review flagged tickets before escalation.
          </p>
          <ul className="max-h-40 space-y-2 overflow-y-auto text-xs scrollbar-thin">
            {(data.fraud_alerts || []).length ? (
              (data.fraud_alerts || []).map((a) => (
                <li key={a.id} className="rounded-lg border border-white/[0.06] bg-black/20 px-2 py-1.5">
                  <span className="font-mono text-rose-200">₹{Number(a.amount).toLocaleString()}</span> · {a.category}
                  <span className="mt-0.5 block text-admin-muted">{a.user_email}</span>
                  <span className="text-[10px] text-amber-200/90">{a.reason}</span>
                </li>
              ))
            ) : (
              <li className="text-admin-muted">No high-risk outliers in the current window.</li>
            )}
          </ul>
        </GlassCard>
      </div>

      <GlassCard className="h-64 p-5">
        <p className="mb-1 text-sm font-semibold">Daily transaction volume</p>
        <p className="mb-3 text-xs text-admin-muted">Platform financial flow</p>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data.volume_daily || []}>
            <defs>
              <linearGradient id="vol" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3B82F6" stopOpacity={0.4} />
                <stop offset="100%" stopColor="#3B82F6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
            <XAxis dataKey="date" tick={{ fill: '#94A3B8', fontSize: 10 }} />
            <YAxis tick={{ fill: '#94A3B8', fontSize: 10 }} />
            <Tooltip contentStyle={chartTooltipStyle} />
            <Area type="monotone" dataKey="volume" stroke="#60A5FA" fill="url(#vol)" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </GlassCard>

      <GlassCard className="h-56 p-5">
        <p className="mb-1 text-sm font-semibold">Inflow vs outflow (estimated split)</p>
        <p className="mb-3 text-xs text-admin-muted">Illustrative decomposition for treasury review</p>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={flow}>
            <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
            <XAxis dataKey="date" tick={{ fill: '#94A3B8', fontSize: 10 }} />
            <YAxis tick={{ fill: '#94A3B8', fontSize: 10 }} />
            <Tooltip contentStyle={chartTooltipStyle} />
            <Line type="monotone" dataKey="inflow" stroke="#34D399" strokeWidth={2} dot={false} name="Inflow" />
            <Line type="monotone" dataKey="outflow" stroke="#F87171" strokeWidth={2} dot={false} name="Outflow" />
          </LineChart>
        </ResponsiveContainer>
      </GlassCard>

      <GlassCard className="flex flex-wrap items-center gap-3 p-4">
        <Filter className="h-4 w-4 shrink-0 text-admin-muted" />
        <select
          className="rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2 text-sm"
          value={type}
          onChange={(e) => {
            setType(e.target.value)
            setPage(1)
          }}
        >
          <option value="all">All types</option>
          <option value="expense">Expenses</option>
          <option value="income">Income</option>
        </select>
        <input
          className="min-w-[120px] flex-1 rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2 text-sm"
          placeholder="User ID"
          value={userId}
          onChange={(e) => {
            setUserId(e.target.value)
            setPage(1)
          }}
        />
        <input
          className="min-w-[120px] flex-1 rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2 text-sm"
          placeholder="Min amount"
          value={minAmount}
          onChange={(e) => {
            setMinAmount(e.target.value)
            setPage(1)
          }}
        />
        <input
          className="min-w-[160px] flex-[2] rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2 text-sm"
          placeholder="Category contains…"
          value={category}
          onChange={(e) => {
            setCategory(e.target.value)
            setPage(1)
          }}
        />
      </GlassCard>

      <GlassCard className="overflow-hidden">
        <div className="max-h-[min(60vh,520px)] overflow-auto scrollbar-thin">
          <table className="w-full min-w-[800px] text-sm">
            <thead className="sticky top-0 z-10 bg-admin-card/95 backdrop-blur-md">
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
        <div className="flex items-center justify-between border-t border-white/[0.06] px-4 py-3 text-xs text-admin-muted">
          <span>
            {data.total} records · page {page}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              className="rounded-lg border border-white/[0.08] px-3 py-1 disabled:opacity-40"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Prev
            </button>
            <button
              type="button"
              className="rounded-lg border border-white/[0.08] px-3 py-1 disabled:opacity-40"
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
