import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { useState } from 'react'
import client from '../api/adminClient'
import { formatDateTime } from '../lib/formatDateTime'
import { Skeleton } from '../components/ui/Skeleton'

export default function ActiveUsersPage() {
  const [page, setPage] = useState(1)
  const [days] = useState(7)

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users-active', page, days],
    queryFn: async () => {
      const { data: d } = await client.get('/users', {
        params: { page, per_page: 15, active_days: days, sort: 'active', order: 'desc' },
      })
      return d
    },
  })

  if (isLoading) return <Skeleton className="h-64 rounded-lg" />

  const rows = data?.items || []
  const totalPages = data?.pages || 1

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold">Active users</h2>
        <p className="text-sm text-admin-muted">
          Accounts with activity in the last {days} days (not suspended).
        </p>
      </div>

      <div className="overflow-x-auto rounded-lg border border-white/10">
        <table className="w-full min-w-[520px] text-left text-sm">
          <thead className="border-b border-white/10 bg-white/[0.03] text-xs text-admin-muted">
            <tr>
              <th className="p-3">Name</th>
              <th className="p-3">Email</th>
              <th className="p-3">Last active</th>
              <th className="p-3 text-right"> </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((u) => (
              <tr key={u.id} className="border-b border-white/5">
                <td className="p-3 font-medium">{u.full_name}</td>
                <td className="p-3 text-admin-muted">{u.email}</td>
                <td className="p-3 text-xs text-admin-muted">{formatDateTime(u.last_active)}</td>
                <td className="p-3 text-right">
                  <Link to={`/users/${u.id}`} className="text-xs text-indigo-400 hover:underline">
                    Details
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-admin-muted">
        Page {page} of {totalPages} · {data?.total ?? 0} users
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={page <= 1}
          className="rounded border border-white/10 px-3 py-1 text-sm disabled:opacity-40"
          onClick={() => setPage((p) => p - 1)}
        >
          Previous
        </button>
        <button
          type="button"
          disabled={page >= totalPages}
          className="rounded border border-white/10 px-3 py-1 text-sm disabled:opacity-40"
          onClick={() => setPage((p) => p + 1)}
        >
          Next
        </button>
      </div>
    </div>
  )
}
