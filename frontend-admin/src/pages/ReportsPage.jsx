import { useQuery } from '@tanstack/react-query'
import { Line, LineChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import client from '../api/adminClient'
import Button from '../components/ui/Button'
import GlassCard from '../components/ui/GlassCard'
import { useAdminUi } from '../store/uiStore'

export default function ReportsPage() {
  const pushToast = useAdminUi((s) => s.pushToast)
  const { data } = useQuery({
    queryKey: ['admin-reports'],
    queryFn: async () => {
      const { data: d } = await client.get('/reports/summary')
      return d
    },
  })

  const cohorts = data?.retention_cohorts || []

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Reports & analytics</h1>
          <p className="text-sm text-admin-muted mt-1">Exports, scheduled jobs, and retention modeling.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" className="text-xs" onClick={() => pushToast({ title: 'CSV', message: 'User report exporting…' })}>
            Users CSV
          </Button>
          <Button variant="outline" className="text-xs" onClick={() => pushToast({ title: 'PDF', message: 'Finance deck queued.' })}>
            Revenue PDF
          </Button>
          <Button className="text-xs" onClick={() => pushToast({ title: 'Scheduled', message: `${data?.scheduled ?? 0} jobs active.` })}>
            Schedule report
          </Button>
        </div>
      </div>

      <GlassCard className="p-5 h-80">
        <p className="text-sm font-semibold mb-3">Retention cohorts</p>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={cohorts}>
            <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
            <XAxis dataKey="week" tick={{ fill: '#94A3B8', fontSize: 10 }} />
            <YAxis tick={{ fill: '#94A3B8', fontSize: 10 }} />
            <Tooltip contentStyle={{ background: '#111827', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12 }} />
            <Line type="monotone" dataKey="retention" stroke="#34D399" strokeWidth={2} dot />
          </LineChart>
        </ResponsiveContainer>
      </GlassCard>
    </div>
  )
}
