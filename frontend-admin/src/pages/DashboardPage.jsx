import { useQuery } from '@tanstack/react-query'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { motion } from 'framer-motion'
import {
  Activity,
  Cpu,
  DollarSign,
  MessageSquare,
  Radar,
  Receipt,
  Sparkles,
  TrendingUp,
  Users,
  Zap,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import client from '../api/adminClient'
import AnimatedCounter from '../components/ui/AnimatedCounter'
import Button from '../components/ui/Button'
import GlassCard from '../components/ui/GlassCard'
import PageHeader from '../components/ui/PageHeader'
import { Skeleton } from '../components/ui/Skeleton'
import { chartTooltipStyle } from '../lib/chartTheme'
import { useAdminUi } from '../store/uiStore'

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.05 } },
}
const item = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] } },
}

function StatCard({ label, value, suffix, icon: Icon, accent, formatNumber }) {
  const fmt = formatNumber || ((v) => (suffix === '%' ? v.toFixed(1) : String(Math.round(v))))
  return (
    <motion.div variants={item} className="h-full">
      <GlassCard className="relative h-full overflow-hidden p-4 transition-shadow duration-300 hover:shadow-glow">
        <div className={`pointer-events-none absolute -right-8 -top-12 h-28 w-28 rounded-full opacity-35 blur-2xl ${accent}`} />
        <div className="relative flex justify-between gap-3">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wide text-admin-muted">{label}</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums tracking-tight">
              <AnimatedCounter value={typeof value === 'number' ? value : 0} formatter={fmt} />
              {suffix ? <span className="text-lg text-admin-muted">{suffix}</span> : null}
            </p>
          </div>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04]">
            <Icon className="h-5 w-5 text-indigo-200" />
          </div>
        </div>
      </GlassCard>
    </motion.div>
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
      <div className="space-y-8">
        <Skeleton className="h-24 w-full max-w-xl rounded-2xl" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
      </div>
    )
  }

  const s = data.stats || {}
  const charts = data.charts || {}
  const widgets = data.widgets || {}
  const healthOk = (s.system_health || '').toLowerCase() === 'ok'

  return (
    <div className="space-y-10 pb-4">
      <PageHeader
        title="Mission control"
        subtitle="Live platform telemetry, revenue signals, AI throughput, and operator shortcuts for FinanceOS."
        actions={
          <>
            <Button variant="ghost" className="text-xs" onClick={() => pushToast({ title: 'Invite', message: 'Admin invite flow queued.' })}>
              Add admin
            </Button>
            <Button variant="ghost" className="text-xs" onClick={() => pushToast({ title: 'Broadcast', message: 'Open notification composer.' })}>
              Send notification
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
          </>
        }
      />

      <motion.div variants={container} initial="hidden" animate="show" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total users" value={s.total_users} icon={Users} accent="bg-indigo-500" />
        <StatCard label="Active users (7d)" value={s.active_users} icon={Activity} accent="bg-emerald-500" />
        <StatCard label="Total revenue" value={s.total_revenue} icon={DollarSign} accent="bg-amber-500" />
        <StatCard label="Transactions" value={s.total_transactions} icon={Receipt} accent="bg-sky-500" />
        <StatCard label="AI chat requests" value={s.ai_chat_requests} icon={MessageSquare} accent="bg-violet-500" />
        <StatCard label="Subscription MRR" value={s.subscription_revenue} icon={TrendingUp} accent="bg-fuchsia-500" />
        <StatCard label="Growth" value={s.growth_pct} suffix="%" icon={Zap} accent="bg-orange-500" formatNumber={(v) => v.toFixed(1)} />
        <motion.div variants={item} className="h-full">
          <GlassCard className="relative h-full overflow-hidden p-4">
            <div className={`pointer-events-none absolute -right-8 -top-12 h-28 w-28 rounded-full opacity-35 blur-2xl ${healthOk ? 'bg-teal-500' : 'bg-rose-500'}`} />
            <div className="relative flex justify-between gap-3">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wide text-admin-muted">System health</p>
                <p className="mt-2 text-2xl font-semibold capitalize tracking-tight">{s.system_health || 'unknown'}</p>
                <p className="mt-1 text-[11px] text-admin-muted">Database and core services heartbeat</p>
              </div>
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04]">
                <Cpu className={`h-5 w-5 ${healthOk ? 'text-teal-300' : 'text-rose-300'}`} />
              </div>
            </div>
          </GlassCard>
        </motion.div>
      </motion.div>

      <div className="grid gap-6 xl:grid-cols-2">
        <GlassCard className="h-80 p-5">
          <div className="mb-4 flex items-start justify-between gap-2">
            <div>
              <p className="text-sm font-semibold">User growth</p>
              <p className="text-xs text-admin-muted">Daily signups · 14 days</p>
            </div>
            <Radar className="h-4 w-4 text-admin-muted opacity-60" />
          </div>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={charts.user_growth || []}>
              <defs>
                <linearGradient id="ug" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366F1" stopOpacity={0.55} />
                  <stop offset="100%" stopColor="#6366F1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="date" tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <YAxis tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <Tooltip contentStyle={chartTooltipStyle} />
              <Area type="monotone" dataKey="signups" stroke="#818CF8" fill="url(#ug)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </GlassCard>

        <GlassCard className="h-80 p-5">
          <div className="mb-4">
            <p className="text-sm font-semibold">Active users</p>
            <p className="text-xs text-admin-muted">Daily pulses from profile activity timestamps</p>
          </div>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={charts.active_users_daily || []}>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="date" tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <YAxis tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <Tooltip contentStyle={chartTooltipStyle} />
              <Line type="monotone" dataKey="active" stroke="#34D399" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </GlassCard>

        <GlassCard className="h-80 p-5">
          <div className="mb-4">
            <p className="text-sm font-semibold">Expense analytics</p>
            <p className="text-xs text-admin-muted">Platform-wide recorded outflows by day</p>
          </div>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={charts.expense_analytics || []}>
              <defs>
                <linearGradient id="ex" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#EF4444" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#EF4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="date" tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <YAxis tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <Tooltip contentStyle={chartTooltipStyle} />
              <Area type="monotone" dataKey="expenses" stroke="#F87171" fill="url(#ex)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </GlassCard>

        <GlassCard className="h-80 p-5">
          <div className="mb-4">
            <p className="text-sm font-semibold">AI usage</p>
            <p className="text-xs text-admin-muted">Messages per day</p>
          </div>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={charts.ai_usage_daily || []}>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="date" tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <YAxis tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <Tooltip contentStyle={chartTooltipStyle} />
              <Line type="monotone" dataKey="requests" stroke="#A78BFA" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </GlassCard>

        <GlassCard className="h-80 p-5">
          <div className="mb-4">
            <p className="text-sm font-semibold">Transaction volume</p>
            <p className="text-xs text-admin-muted">Combined income and expense movement</p>
          </div>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={charts.transaction_volume || []}>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="date" tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <YAxis tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <Tooltip contentStyle={chartTooltipStyle} />
              <Bar dataKey="volume" fill="#7C3AED" radius={[6, 6, 0, 0]} opacity={0.9} />
            </BarChart>
          </ResponsiveContainer>
        </GlassCard>

        <GlassCard className="h-80 p-5">
          <div className="mb-4">
            <p className="text-sm font-semibold">Revenue analytics</p>
            <p className="text-xs text-admin-muted">Illustrative control-plane series</p>
          </div>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={charts.revenue_trend || []}>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="month" tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <YAxis tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <Tooltip contentStyle={chartTooltipStyle} />
              <Area type="monotone" dataKey="amount" stroke="#F59E0B" fill="rgba(245,158,11,0.12)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </GlassCard>

        <GlassCard className="h-80 p-5 xl:col-span-2">
          <div className="mb-4">
            <p className="text-sm font-semibold">Subscription analytics</p>
            <p className="text-xs text-admin-muted">Subscriber counts and illustrative MRR by month</p>
          </div>
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={charts.subscription_growth || []}>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="month" tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <YAxis yAxisId="left" tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <YAxis yAxisId="right" orientation="right" tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <Tooltip contentStyle={chartTooltipStyle} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar yAxisId="right" dataKey="mrr" fill="rgba(79,70,229,0.35)" radius={[4, 4, 0, 0]} name="MRR" />
              <Line yAxisId="left" type="monotone" dataKey="subscribers" stroke="#34D399" strokeWidth={2} dot={false} name="Subscribers" />
            </ComposedChart>
          </ResponsiveContainer>
        </GlassCard>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <GlassCard className="p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <p className="text-sm font-semibold">Most used surfaces</p>
              <p className="text-xs text-admin-muted">Relative engagement mix</p>
            </div>
            <Sparkles className="h-4 w-4 text-indigo-300" />
          </div>
          <div className="space-y-3">
            {(widgets.top_features || []).map((f) => (
              <div key={f.name}>
                <div className="mb-1 flex justify-between text-xs">
                  <span>{f.name}</span>
                  <span className="text-admin-muted">{f.usage_pct}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${f.usage_pct}%` }}
                    transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full rounded-full bg-gradient-primary"
                  />
                </div>
              </div>
            ))}
          </div>
        </GlassCard>

        <GlassCard className="space-y-4 p-5">
          <p className="text-sm font-semibold">Live signals</p>
          <div className="space-y-2 rounded-xl border border-white/[0.08] bg-white/[0.03] p-3 text-xs text-admin-muted">
            <p>
              AI processing load: <span className="font-semibold text-white">{widgets.ai_load_pct}%</span>
            </p>
            <p>
              Daily signups: <span className="font-semibold text-white">{s.daily_signups}</span>
            </p>
            <p>
              Database: <span className="font-semibold text-emerald-300">{widgets.server_status?.database || '—'}</span>
            </p>
            <p>
              Financial transaction volume is mirrored in the ledger charts above for anomaly review.
            </p>
          </div>
        </GlassCard>

        <GlassCard className="p-5 lg:col-span-3">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-sm font-semibold">Real-time user activity</p>
              <p className="text-xs text-admin-muted">Latest workspace pulses across the fleet</p>
            </div>
            <Link to="/users" className="text-xs font-medium text-indigo-300 hover:text-indigo-200">
              Open directory →
            </Link>
          </div>
          <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-3">
            {(widgets.recent_activity || []).map((a) => (
              <div key={`${a.id}-${a.at}`} className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2.5 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate font-medium">{a.name}</p>
                  <span className="shrink-0 text-[10px] text-admin-muted">{a.at?.slice(11, 19)}</span>
                </div>
                <p className="truncate text-xs text-admin-muted">{a.user}</p>
                <p className="mt-1 text-[11px] text-indigo-200/90">{a.action}</p>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>
    </div>
  )
}
