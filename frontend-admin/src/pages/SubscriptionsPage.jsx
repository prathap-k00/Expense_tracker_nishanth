import { useQuery } from '@tanstack/react-query'
import { Pie, PieChart, Cell, ResponsiveContainer, Tooltip } from 'recharts'
import client from '../api/adminClient'
import GlassCard from '../components/ui/GlassCard'
import { Skeleton } from '../components/ui/Skeleton'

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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Subscriptions</h1>
        <p className="text-sm text-admin-muted mt-1">Plans, MRR composition, churn, and trial funnel.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <GlassCard className="p-5 md:col-span-2 h-80">
          <p className="text-sm font-semibold mb-2">Plan distribution</p>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={pie} dataKey="value" nameKey="name" innerRadius={60} outerRadius={100} paddingAngle={2}>
                {pie.map((_, i) => (
                  <Cell key={_.name} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: '#111827', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </GlassCard>
        <GlassCard className="p-5 space-y-4">
          <div>
            <p className="text-xs text-admin-muted">MRR (illustrative)</p>
            <p className="text-3xl font-semibold">₹{data.mrr_total?.toLocaleString?.() ?? data.mrr_total}</p>
          </div>
          <div>
            <p className="text-xs text-admin-muted">Churn</p>
            <p className="text-2xl font-semibold text-amber-300">{data.churn_pct}%</p>
          </div>
          <div>
            <p className="text-xs text-admin-muted">Trials</p>
            <p className="text-2xl font-semibold">{data.trials}</p>
          </div>
        </GlassCard>
      </div>

      <GlassCard className="overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/[0.08] text-left text-xs uppercase text-admin-muted">
              <th className="p-3">Plan</th>
              <th className="p-3 text-right">Subscribers</th>
              <th className="p-3 text-right">Plan MRR</th>
            </tr>
          </thead>
          <tbody>
            {(data.plans || []).map((p) => (
              <tr key={p.id} className="border-b border-white/[0.04]">
                <td className="p-3 capitalize font-medium">{p.id}</td>
                <td className="p-3 text-right tabular-nums">{p.subscribers}</td>
                <td className="p-3 text-right tabular-nums text-emerald-300">₹{p.mrr}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </GlassCard>
    </div>
  )
}
