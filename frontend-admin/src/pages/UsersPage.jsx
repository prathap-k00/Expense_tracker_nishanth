import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Search } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useState } from 'react'
import client from '../api/adminClient'
import { Skeleton } from '../components/ui/Skeleton'
import { cn } from '../lib/cn'
import { useAdminUi } from '../store/uiStore'

export default function UsersPage() {
  const qc = useQueryClient()
  const pushToast = useAdminUi((s) => s.pushToast)
  const [page, setPage] = useState(1)
  const [q, setQ] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users', page, q],
    queryFn: async () => {
      const { data: d } = await client.get('/users', { params: { page, per_page: 10, q } })
      return d
    },
  })

  const suspend = useMutation({
    mutationFn: (id) => client.post(`/users/${id}/suspend`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-users'] })
      qc.invalidateQueries({ queryKey: ['admin-users-active'] })
      pushToast({ title: 'Suspended', message: 'User access was revoked.' })
    },
  })

  const activate = useMutation({
    mutationFn: (id) => client.post(`/users/${id}/activate`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-users'] })
      qc.invalidateQueries({ queryKey: ['admin-users-active'] })
      pushToast({ title: 'Activated', message: 'User can sign in again.' })
    },
  })

  if (isLoading) return <Skeleton className="h-64 rounded-lg" />

  const rows = data?.items || []
  const totalPages = data?.pages || 1

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold">Users</h2>
        <p className="text-sm text-admin-muted">Search, open details, or suspend accounts.</p>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-admin-muted" />
        <input
          className="w-full rounded-lg border border-white/10 bg-admin-card py-2 pl-9 pr-3 text-sm"
          placeholder="Search email or name…"
          value={q}
          onChange={(e) => {
            setQ(e.target.value)
            setPage(1)
          }}
        />
      </div>

      <div className="overflow-x-auto rounded-lg border border-white/10">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-white/10 bg-white/[0.03] text-xs text-admin-muted">
            <tr>
              <th className="p-3">Name</th>
              <th className="p-3">Email</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((u) => (
              <tr key={u.id} className="border-b border-white/5 hover:bg-white/[0.02]">
                <td className="p-3 font-medium">{u.full_name}</td>
                <td className="p-3 text-admin-muted">{u.email}</td>
                <td className="p-3">
                  <span className={cn('text-xs', u.status === 'active' ? 'text-emerald-400' : 'text-rose-400')}>{u.status}</span>
                </td>
                <td className="p-3 text-right space-x-3">
                  <Link to={`/users/${u.id}`} className="text-xs text-indigo-400 hover:underline">
                    Details
                  </Link>
                  {u.status === 'active' ? (
                    <button type="button" className="text-xs text-rose-400 hover:underline" onClick={() => suspend.mutate(u.id)}>
                      Suspend
                    </button>
                  ) : (
                    <button type="button" className="text-xs text-emerald-400 hover:underline" onClick={() => activate.mutate(u.id)}>
                      Activate
                    </button>
                  )}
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
