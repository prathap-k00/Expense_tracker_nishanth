import { useQuery } from '@tanstack/react-query'
import { Activity, Flag, Gauge, MessageSquare, Timer } from 'lucide-react'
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
import { useAdminUi } from '../store/uiStore'

export default function AIMonitoringPage() {
  const pushToast = useAdminUi((s) => s.pushToast)
  const { data, isLoading } = useQuery({
    queryKey: ['admin-ai'],
    queryFn: async () => {
      const { data: d } = await client.get('/ai/stats')
      return d
    },
  })

  if (isLoading || !data) return <Skeleton className="h-[520px] rounded-2xl" />

  const chartData = (data.logs || []).slice(0, 12).map((l) => ({ i: `#${l.id}`, len: (l.content || '').length }))

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI operations"
        subtitle="Latency, throughput, token heuristics, and live conversation intelligence for FinanceOS copilots."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <GlassCard className="flex items-center gap-3 p-4">
          <MessageSquare className="h-8 w-8 text-indigo-300" />
          <div>
            <p className="text-xs text-admin-muted">User prompts</p>
            <p className="text-2xl font-semibold tabular-nums">{data.totals.user_messages}</p>
          </div>
        </GlassCard>
        <GlassCard className="flex items-center gap-3 p-4">
          <Activity className="h-8 w-8 text-emerald-300" />
          <div>
            <p className="text-xs text-admin-muted">AI uptime</p>
            <p className="text-2xl font-semibold tabular-nums">{data.uptime_pct}%</p>
          </div>
        </GlassCard>
        <GlassCard className="flex items-center gap-3 p-4">
          <Timer className="h-8 w-8 text-amber-300" />
          <div>
            <p className="text-xs text-admin-muted">Avg response speed</p>
            <p className="text-2xl font-semibold tabular-nums">{data.avg_latency_ms}ms</p>
          </div>
        </GlassCard>
        <GlassCard className="flex items-center gap-3 p-4">
          <Gauge className="h-8 w-8 text-sky-300" />
          <div>
            <p className="text-xs text-admin-muted">Satisfaction</p>
            <p className="text-2xl font-semibold tabular-nums">{data.satisfaction_score}</p>
            <p className="text-[10px] text-admin-muted">/ 5.0 rolling</p>
          </div>
        </GlassCard>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <GlassCard className="h-72 p-5">
          <p className="mb-1 text-sm font-semibold">Daily AI requests</p>
          <p className="mb-3 text-xs text-admin-muted">Fleet-wide assistant traffic</p>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data.daily_requests || []}>
              <defs>
                <linearGradient id="ai" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#7C3AED" stopOpacity={0.45} />
                  <stop offset="100%" stopColor="#7C3AED" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="date" tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <YAxis tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <Tooltip contentStyle={chartTooltipStyle} />
              <Area type="monotone" dataKey="requests" stroke="#A78BFA" fill="url(#ai)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </GlassCard>
        <GlassCard className="h-72 p-5">
          <p className="mb-1 text-sm font-semibold">Prompt length proxy</p>
          <p className="mb-3 text-xs text-admin-muted">Recent message complexity</p>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="i" tick={{ fill: '#94A3B8', fontSize: 9 }} />
              <YAxis tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <Tooltip contentStyle={chartTooltipStyle} />
              <Bar dataKey="len" fill="#6366F1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </GlassCard>
        <GlassCard className="p-5 lg:col-span-2">
          <p className="mb-3 text-sm font-semibold">Most asked financial questions</p>
          <div className="grid gap-2 md:grid-cols-3">
            {(data.top_questions || []).map((q) => (
              <div key={q.text} className="rounded-xl border border-white/[0.06] px-3 py-3">
                <p className="text-xs text-admin-muted line-clamp-2">{q.text}</p>
                <p className="mt-2 text-lg font-semibold tabular-nums">{q.count}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs text-admin-muted">
            Token usage estimate: <span className="text-white">{data.token_usage_estimate?.toLocaleString()}</span> (heuristic from prompt volume)
          </p>
        </GlassCard>
      </div>

      <GlassCard className="p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-sm font-semibold">Conversation logs</p>
            <p className="text-xs text-admin-muted">Flag inappropriate prompts for policy review</p>
          </div>
        </div>
        <div className="max-h-[420px] space-y-2 overflow-y-auto scrollbar-thin text-xs">
          {(data.logs || []).map((l) => (
            <div key={l.id} className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
              <div className="mb-1 flex flex-wrap items-center justify-between gap-2 text-admin-muted">
                <span>{l.user_email}</span>
                <div className="flex items-center gap-2">
                  <span>{l.created_at}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 px-2 text-[10px]"
                    onClick={() => pushToast({ title: 'Flagged', message: `Message #${l.id} queued for trust & safety.` })}
                  >
                    <Flag className="h-3 w-3" /> Flag
                  </Button>
                </div>
              </div>
              <span className="text-[10px] uppercase text-indigo-300">{l.role}</span>
              <p className="mt-1 whitespace-pre-wrap text-admin-muted">{l.content}</p>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  )
}
