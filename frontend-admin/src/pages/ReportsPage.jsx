import { useQuery } from '@tanstack/react-query'
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Area,
  AreaChart,
} from 'recharts'
import client from '../api/adminClient'
import Button from '../components/ui/Button'
import GlassCard from '../components/ui/GlassCard'
import PageHeader from '../components/ui/PageHeader'
import { chartTooltipStyle } from '../lib/chartTheme'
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
  const revenue = data?.revenue_trend || []
  const engagement = data?.engagement || []
  const expenseTrend = data?.expense_trend || []

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & analytics"
        subtitle="Exports, scheduled jobs, retention modeling, revenue trends, and engagement telemetry."
        actions={
          <>
            <Button variant="outline" className="text-xs" onClick={() => pushToast({ title: 'CSV', message: 'User report exporting…' })}>
              Users CSV
            </Button>
            <Button variant="outline" className="text-xs" onClick={() => pushToast({ title: 'PDF', message: 'Finance deck queued.' })}>
              Revenue PDF
            </Button>
            <Button className="text-xs" onClick={() => pushToast({ title: 'Scheduled', message: `${data?.scheduled ?? 0} jobs active.` })}>
              Schedule report
            </Button>
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <GlassCard className="h-80 p-5">
          <p className="mb-1 text-sm font-semibold">User retention</p>
          <p className="mb-3 text-xs text-admin-muted">Weekly cohort retention</p>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={cohorts}>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="week" tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <YAxis tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <Tooltip contentStyle={chartTooltipStyle} />
              <Line type="monotone" dataKey="retention" stroke="#34D399" strokeWidth={2} dot />
            </LineChart>
          </ResponsiveContainer>
        </GlassCard>
        <GlassCard className="h-80 p-5">
          <p className="mb-1 text-sm font-semibold">Revenue trends</p>
          <p className="mb-3 text-xs text-admin-muted">Control-plane revenue narrative</p>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={revenue}>
              <defs>
                <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10B981" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#10B981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="month" tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <YAxis tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <Tooltip contentStyle={chartTooltipStyle} />
              <Area type="monotone" dataKey="revenue" stroke="#34D399" fill="url(#rev)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </GlassCard>
        <GlassCard className="h-80 p-5">
          <p className="mb-1 text-sm font-semibold">Engagement metrics</p>
          <p className="mb-3 text-xs text-admin-muted">DAU and sessions (illustrative)</p>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={engagement}>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="day" tick={{ fill: '#94A3B8', fontSize: 9 }} />
              <YAxis tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <Tooltip contentStyle={chartTooltipStyle} />
              <Line type="monotone" dataKey="dau" stroke="#60A5FA" strokeWidth={2} dot={false} name="DAU" />
              <Line type="monotone" dataKey="sessions" stroke="#F472B6" strokeWidth={2} dot={false} name="Sessions" />
            </LineChart>
          </ResponsiveContainer>
        </GlassCard>
        <GlassCard className="h-80 p-5">
          <p className="mb-1 text-sm font-semibold">Expense trends</p>
          <p className="mb-3 text-xs text-admin-muted">Fleet-wide spend curve</p>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={expenseTrend}>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="month" tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <YAxis tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <Tooltip contentStyle={chartTooltipStyle} />
              <Line type="monotone" dataKey="expenses" stroke="#F87171" strokeWidth={2} dot />
            </LineChart>
          </ResponsiveContainer>
        </GlassCard>
      </div>

      <GlassCard className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm text-admin-muted">
        <span>Exports ready: {data?.exports_ready ? 'Yes' : 'No'}</span>
        <span>Scheduled report jobs: {data?.scheduled ?? 0}</span>
      </GlassCard>
    </div>
  )
}
