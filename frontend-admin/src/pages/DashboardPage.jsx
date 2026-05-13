import { useQuery } from '@tanstack/react-query'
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
import { Activity, Cpu, DollarSign, MessageSquare, TrendingUp, Users, Zap } from 'lucide-react'
import { Link } from 'react-router-dom'
import client from '../api/adminClient'
import AnimatedCounter from '../components/ui/AnimatedCounter'
import Button from '../components/ui/Button'
import GlassCard from '../components/ui/GlassCard'
import { Skeleton } from '../components/ui/Skeleton'
import { useAdminUi } from '../store/uiStore'

function StatCard({ label, value, suffix, icon: Icon, accent, formatNumber }) {
  const fmt = formatNumber || ((v) => (suffix === '%' ? v.toFixed(1) : String(Math.round(v))))
  return (
    <GlassCard className="p-4 relative overflow-hidden">
      <div className={`pointer-events-none absolute -right-8 -top-12 h-28 w-28 rounded-full opacity-40 blur-2xl ${accent}`} />
      <div className="relative flex justify-between gap-3">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wide text-admin-muted">{label}</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums">
            <AnimatedCounter value={typeof value === 'number' ? value : 0} formatter={fmt} />
            {suffix ? <span className="text-lg text-admin-muted">{suffix}</span> : null}
          </p>
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04]">
          <Icon className="h-5 w-5 text-indigo-200" />
        </div>
      </div>
    </GlassCard>
  )
}

export default function DashboardPage() {
  const pushToast = useAdminUi((s) => s.pushToast)
  const { data, isLoading } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: async () => {
      const { data: d } = await client.get('/dashboard')
      return d
    },
  })

  if (isLoading || !data) {
    return (
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="h-28 rounded-2xl" />
        ))}
      </div>
    )
  }

  const s = data.stats || {}
  const charts = data.charts || {}
  const widgets = data.widgets || {}

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Mission overview</h1>
          <p className="text-sm text-admin-muted mt-1">Live platform telemetry, revenue signals, and AI throughput.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="ghost" className="text-xs" onClick={() => pushToast({ title: 'Invite', message: 'Admin invite flow queued.' })}>
            Add admin
          </Button>
          <Button variant="ghost" className="text-xs" onClick={() => pushToast({ title: 'Broadcast', message: 'Notification composer opened.' })}>
            Send alert
          </Button>
          <Link to="/users">
            <Button variant="outline" className="text-xs">
              Suspend user
            </Button>
          </Link>
          <Button className="text-xs" onClick={() => pushToast({ title: 'Export', message: 'Generating consolidated CSV…' })}>
            Export reports
          </Button>
          <Link to="/ai">
            <Button variant="ghost" className="text-xs border border-indigo-500/30">
              AI monitoring
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total users" value={s.total_users} icon={Users} accent="bg-indigo-500" />
        <StatCard label="Active (7d)" value={s.active_users} icon={Activity} accent="bg-emerald-500" />
        <StatCard label="Total revenue" value={s.total_revenue} icon={DollarSign} accent="bg-amber-500" />
        <StatCard label="Transactions" value={s.total_transactions} icon={TrendingUp} accent="bg-sky-500" />
        <StatCard label="AI chat requests" value={s.ai_chat_requests} icon={MessageSquare} accent="bg-violet-500" />
        <StatCard label="Subscription MRR" value={s.subscription_revenue} icon={DollarSign} accent="bg-fuchsia-500" />
        <StatCard
          label="Growth"
          value={s.growth_pct}
          suffix="%"
          icon={Zap}
          accent="bg-orange-500"
          formatNumber={(v) => v.toFixed(1)}
        />
        <GlassCard className="p-4 relative overflow-hidden">
          <div className="pointer-events-none absolute -right-8 -top-12 h-28 w-28 rounded-full opacity-40 blur-2xl bg-teal-500" />
          <div className="relative flex justify-between gap-3">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wide text-admin-muted">System health</p>
              <p className="mt-2 text-2xl font-semibold capitalize">{s.system_health || 'unknown'}</p>
              <p className="mt-1 text-[11px] text-admin-muted">DB + services heartbeat</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04]">
              <Cpu className="h-5 w-5 text-teal-300" />
            </div>
          </div>
        </GlassCard>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <GlassCard className="p-5 h-80">
          <p className="text-sm font-semibold mb-1">User growth</p>
          <p className="text-xs text-admin-muted mb-4">Daily signups · 14d</p>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={charts.user_growth || []}>
              <defs>
                <linearGradient id="ug" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366F1" stopOpacity={0.5} />
                  <stop offset="100%" stopColor="#6366F1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="date" tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <YAxis tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <Tooltip contentStyle={{ background: '#111827', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12 }} />
              <Area type="monotone" dataKey="signups" stroke="#818CF8" fill="url(#ug)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </GlassCard>

        <GlassCard className="p-5 h-80">
          <p className="text-sm font-semibold mb-1">AI usage</p>
          <p className="text-xs text-admin-muted mb-4">Messages / day</p>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={charts.ai_usage_daily || []}>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="date" tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <YAxis tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <Tooltip contentStyle={{ background: '#111827', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12 }} />
              <Line type="monotone" dataKey="requests" stroke="#34D399" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </GlassCard>

        <GlassCard className="p-5 h-80">
          <p className="text-sm font-semibold mb-1">Transaction volume</p>
          <p className="text-xs text-admin-muted mb-4">Inflow + outflow</p>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={charts.transaction_volume || []}>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="date" tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <YAxis tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <Tooltip contentStyle={{ background: '#111827', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12 }} />
              <Bar dataKey="volume" fill="#A855F7" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </GlassCard>

        <GlassCard className="p-5 h-80">
          <p className="text-sm font-semibold mb-1">Revenue analytics</p>
          <p className="text-xs text-admin-muted mb-4">Illustrative series</p>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={charts.revenue_trend || []}>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="month" tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <YAxis tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <Tooltip contentStyle={{ background: '#111827', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12 }} />
              <Area type="monotone" dataKey="amount" stroke="#F59E0B" fill="rgba(245,158,11,0.15)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </GlassCard>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <GlassCard className="p-5 lg:col-span-2">
          <p className="text-sm font-semibold mb-3">Most used surfaces</p>
          <div className="space-y-3">
            {(widgets.top_features || []).map((f) => (
              <div key={f.name}>
                <div className="flex justify-between text-xs mb-1">
                  <span>{f.name}</span>
                  <span className="text-admin-muted">{f.usage_pct}%</span>
                </div>
                <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-primary" style={{ width: `${f.usage_pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
        <GlassCard className="p-5 space-y-4">
          <p className="text-sm font-semibold">Live signals</p>
          <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3 text-xs text-admin-muted space-y-2">
            <p>AI load: {widgets.ai_load_pct}%</p>
            <p>Daily signups: {s.daily_signups}</p>
            <p>DB: {widgets.server_status?.database || '—'}</p>
          </div>
        </GlassCard>
      </div>
    </div>
  )
}
