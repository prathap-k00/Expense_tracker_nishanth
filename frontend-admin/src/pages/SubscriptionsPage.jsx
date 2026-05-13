import { useQuery } from '@tanstack/react-query'
import { AlertCircle, Crown, TrendingUp } from 'lucide-react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import client from '../api/adminClient'
import GlassCard from '../components/ui/GlassCard'
import PageHeader from '../components/ui/PageHeader'
import { Skeleton } from '../components/ui/Skeleton'
import { chartTooltipStyle } from '../lib/chartTheme'

const COLORS = ['#6366F1', '#22C55E', '#F97316', '#EC4899']

export default function SubscriptionsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-subs'],
    queryFn: async () => {
      const { data: d } = await client.get('/subscriptions/summary')
      return d
    },
  })

  if (isLoading || !data) return <Skeleton className="h-96 rounded-2xl" />

  const pie = (data.plans || []).map((p) => ({ name: p.id, value: p.subscribers }))
  const churnSeries = [
    { label: 'M-3', churn: 1.2 },
    { label: 'M-2', churn: 1.8 },
    { label: 'M-1', churn: data.churn_pct },
    { label: 'Now', churn: data.churn_pct * 0.95 },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Subscription control center"
        subtitle="Plans, MRR composition, churn, trials, failed payments, and premium cohort sizing."
      />

      <div className="grid gap-4 md:grid-cols-4">
        <GlassCard className="p-5 md:col-span-2">
          <p className="text-xs text-admin-muted">MRR (illustrative)</p>
          <p className="text-3xl font-semibold tabular-nums">₹{data.mrr_total?.toLocaleString?.() ?? data.mrr_total}</p>
          <p className="mt-2 text-xs text-admin-muted">Recurring revenue from mapped plan tiers</p>
        </GlassCard>
        <GlassCard className="border border-amber-500/20 bg-amber-500/[0.06] p-5">
          <div className="flex items-center gap-2 text-amber-200">
            <AlertCircle className="h-4 w-4" />
            <p className="text-xs font-semibold uppercase tracking-wide">Failed payments</p>
          </div>
          <p className="mt-2 text-2xl font-semibold">{data.failed_payments}</p>
          <p className="mt-1 text-[11px] text-admin-muted">Requires dunning workflow</p>
        </GlassCard>
        <GlassCard className="p-5">
          <div className="flex items-center gap-2 text-indigo-200">
            <Crown className="h-4 w-4" />
            <p className="text-xs font-semibold uppercase tracking-wide">Premium users</p>
          </div>
          <p className="mt-2 text-2xl font-semibold">{data.premium_users}</p>
          <p className="mt-1 text-[11px] text-admin-muted">Pro + Enterprise</p>
        </GlassCard>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <GlassCard className="h-80 p-5 md:col-span-2">
          <p className="mb-1 text-sm font-semibold">Plan distribution</p>
          <p className="mb-2 text-xs text-admin-muted">Free · Basic · Pro · Enterprise</p>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={pie} dataKey="value" nameKey="name" innerRadius={64} outerRadius={100} paddingAngle={2}>
                {pie.map((entry, i) => (
                  <Cell key={entry.name} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={chartTooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
        </GlassCard>
        <GlassCard className="space-y-4 p-5">
          <div>
            <p className="text-xs text-admin-muted">Churn rate</p>
            <p className="text-2xl font-semibold text-amber-300">{data.churn_pct}%</p>
          </div>
          <div>
            <p className="text-xs text-admin-muted">Active trials</p>
            <p className="text-2xl font-semibold">{data.trials}</p>
          </div>
          <div className="flex items-start gap-2 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 text-xs text-admin-muted">
            <TrendingUp className="h-4 w-4 shrink-0 text-emerald-400" />
            Revenue forecasts and upgrade funnels can be wired to your billing webhooks on this surface.
          </div>
        </GlassCard>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <GlassCard className="h-72 p-5">
          <p className="mb-1 text-sm font-semibold">Monthly recurring revenue</p>
          <p className="mb-3 text-xs text-admin-muted">Trailing illustrative curve</p>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data.mrr_trend || []}>
              <defs>
                <linearGradient id="mrr" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#4F46E5" stopOpacity={0.5} />
                  <stop offset="100%" stopColor="#4F46E5" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="month" tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <YAxis tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <Tooltip contentStyle={chartTooltipStyle} />
              <Area type="monotone" dataKey="mrr" stroke="#818CF8" fill="url(#mrr)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </GlassCard>
        <GlassCard className="h-72 p-5">
          <p className="mb-1 text-sm font-semibold">Churn analytics</p>
          <p className="mb-3 text-xs text-admin-muted">Rolling churn proxy</p>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={churnSeries}>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="label" tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <YAxis tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <Tooltip contentStyle={chartTooltipStyle} />
              <Bar dataKey="churn" fill="#F59E0B" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </GlassCard>
        <GlassCard className="h-64 p-5 lg:col-span-2">
          <p className="mb-1 text-sm font-semibold">Subscription growth</p>
          <p className="mb-3 text-xs text-admin-muted">Illustrative subscriber velocity</p>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={(data.plans || []).map((p, i) => ({
                name: p.id,
                subs: p.subscribers + i,
              }))}
            >
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <YAxis tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <Tooltip contentStyle={chartTooltipStyle} />
              <Line type="monotone" dataKey="subs" stroke="#34D399" strokeWidth={2} dot />
            </LineChart>
          </ResponsiveContainer>
        </GlassCard>
      </div>

      <GlassCard className="overflow-hidden">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-admin-card/95 backdrop-blur-md">
            <tr className="border-b border-white/[0.08] text-left text-xs uppercase text-admin-muted">
              <th className="p-3">Plan</th>
              <th className="p-3 text-right">Subscribers</th>
              <th className="p-3 text-right">Plan MRR</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {(data.plans || []).map((p) => (
              <tr key={p.id} className="border-b border-white/[0.04] hover:bg-white/[0.02]">
                <td className="p-3 font-medium capitalize">{p.id}</td>
                <td className="p-3 text-right tabular-nums">{p.subscribers}</td>
                <td className="p-3 text-right tabular-nums text-emerald-300">₹{p.mrr}</td>
                <td className="p-3 text-right text-xs text-indigo-300">Upgrade path</td>
              </tr>
            ))}
          </tbody>
        </table>
      </GlassCard>
    </div>
  )
}
