import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import client from '../api/adminClient'
import { Skeleton } from '../components/ui/Skeleton'

function Stat({ label, value }) {
  return (
    <div className="rounded-lg border border-white/10 bg-admin-card px-4 py-3">
      <p className="text-xs text-admin-muted">{label}</p>
      <p className="mt-1 text-xl font-semibold tabular-nums">{value}</p>
    </div>
  )
}

export default function DashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: async () => {
      const { data: d } = await client.get('/dashboard')
      return d
    },
  })

  if (isLoading || !data) {
    return (
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-20 rounded-lg" />
        ))}
      </div>
    )
  }

  const s = data.stats || {}

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold">Dashboard</h2>
        <p className="text-sm text-admin-muted">Overview from your FinanceOS backend.</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Stat label="Total users" value={s.total_users ?? '—'} />
        <Stat label="Active (7 days)" value={s.active_users ?? '—'} />
        <Stat label="AI chat requests" value={s.ai_chat_requests ?? '—'} />
        <Stat label="Revenue (est.)" value={s.total_revenue != null ? `₹${s.total_revenue}` : '—'} />
        <Stat label="System" value={s.system_health ?? '—'} />
      </div>

      <div className="flex flex-wrap gap-2 text-sm">
        <Link to="/users" className="rounded-lg bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-500">
          All users
        </Link>
        <Link to="/users/active" className="rounded-lg border border-white/15 px-4 py-2 hover:bg-white/5">
          Active users
        </Link>
      </div>
    </div>
  )
}
