import { useQuery } from '@tanstack/react-query'
import { Activity, Gauge, MessageSquare, Timer } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import client from '../api/adminClient'
import GlassCard from '../components/ui/GlassCard'
import { Skeleton } from '../components/ui/Skeleton'

export default function AIMonitoringPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-ai'],
    queryFn: async () => {
      const { data: d } = await client.get('/ai/stats')
      return d
    },
  })

  if (isLoading || !data) return <Skeleton className="h-[520px] rounded-2xl" />

  const chartData = (data.logs || []).slice(0, 12).map((l, i) => ({ i: `#${l.id}`, len: (l.content || '').length }))

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">AI operations</h1>
        <p className="text-sm text-admin-muted mt-1">Latency, throughput, and conversation intelligence.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <GlassCard className="p-4 flex items-center gap-3">
          <MessageSquare className="h-8 w-8 text-indigo-300" />
          <div>
            <p className="text-xs text-admin-muted">User prompts</p>
            <p className="text-2xl font-semibold">{data.totals.user_messages}</p>
          </div>
        </GlassCard>
        <GlassCard className="p-4 flex items-center gap-3">
          <Activity className="h-8 w-8 text-emerald-300" />
          <div>
            <p className="text-xs text-admin-muted">Uptime</p>
            <p className="text-2xl font-semibold">{data.uptime_pct}%</p>
          </div>
        </GlassCard>
        <GlassCard className="p-4 flex items-center gap-3">
          <Timer className="h-8 w-8 text-amber-300" />
          <div>
            <p className="text-xs text-admin-muted">Avg latency</p>
            <p className="text-2xl font-semibold">{data.avg_latency_ms}ms</p>
          </div>
        </GlassCard>
        <GlassCard className="p-4 flex items-center gap-3">
          <Gauge className="h-8 w-8 text-sky-300" />
          <div>
            <p className="text-xs text-admin-muted">Satisfaction</p>
            <p className="text-2xl font-semibold">{data.satisfaction_score}</p>
          </div>
        </GlassCard>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <GlassCard className="p-5 h-72">
          <p className="text-sm font-semibold mb-3">Prompt length proxy</p>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="i" tick={{ fill: '#94A3B8', fontSize: 9 }} />
              <YAxis tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <Tooltip contentStyle={{ background: '#111827', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12 }} />
              <Bar dataKey="len" fill="#6366F1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </GlassCard>
        <GlassCard className="p-5">
          <p className="text-sm font-semibold mb-3">Top intents</p>
          <ul className="space-y-2">
            {(data.top_questions || []).map((q) => (
              <li key={q.text} className="flex justify-between rounded-xl border border-white/[0.06] px-3 py-2 text-sm">
                <span className="text-admin-muted truncate pr-2">{q.text}</span>
                <span className="font-semibold text-white shrink-0">{q.count}</span>
              </li>
            ))}
          </ul>
          <p className="text-xs text-admin-muted mt-4">Token estimate: {data.token_usage_estimate?.toLocaleString()} (heuristic)</p>
        </GlassCard>
      </div>

      <GlassCard className="p-5">
        <p className="text-sm font-semibold mb-3">Recent conversation logs</p>
        <div className="space-y-2 max-h-[420px] overflow-y-auto scrollbar-thin text-xs">
          {(data.logs || []).map((l) => (
            <div key={l.id} className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
              <div className="flex justify-between text-admin-muted mb-1">
                <span>{l.user_email}</span>
                <span>{l.created_at}</span>
              </div>
              <span className="text-[10px] uppercase text-indigo-300">{l.role}</span>
              <p className="mt-1 text-admin-muted whitespace-pre-wrap">{l.content}</p>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  )
}
