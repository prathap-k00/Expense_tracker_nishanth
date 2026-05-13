import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Ban, CheckCircle, Download, Search, UserCog } from 'lucide-react'
import { useMemo, useState } from 'react'
import client from '../api/adminClient'
import Button from '../components/ui/Button'
import GlassCard from '../components/ui/GlassCard'
import { Skeleton } from '../components/ui/Skeleton'
import { useAdminUi } from '../store/uiStore'
import { cn } from '../lib/cn'

export default function UsersPage() {
  const qc = useQueryClient()
  const pushToast = useAdminUi((s) => s.pushToast)
  const [page, setPage] = useState(1)
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('')
  const [selected, setSelected] = useState(() => new Set())

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users', page, q, status],
    queryFn: async () => {
      const { data: d } = await client.get('/users', { params: { page, per_page: 10, q, status } })
      return d
    },
  })

  const suspend = useMutation({
    mutationFn: (id) => client.post(`/users/${id}/suspend`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-users'] })
      pushToast({ title: 'User suspended', message: 'Access revoked for this account.' })
    },
  })

  const activate = useMutation({
    mutationFn: (id) => client.post(`/users/${id}/activate`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-users'] })
      pushToast({ title: 'User activated', message: 'Account restored.' })
    },
  })

  const rows = data?.items || []
  const totalPages = data?.pages || 1

  const allIds = useMemo(() => rows.map((r) => r.id), [rows])

  const toggleAll = () => {
    if (selected.size === rows.length) setSelected(new Set())
    else setSelected(new Set(allIds))
  }

  const toggleOne = (id) => {
    const next = new Set(selected)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setSelected(next)
  }

  if (isLoading) {
    return <Skeleton className="h-96 rounded-2xl" />
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">User management</h1>
          <p className="text-sm text-admin-muted mt-1">Search, verify, suspend, and export your customer base.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            className="text-xs"
            disabled={!selected.size}
            onClick={() => pushToast({ title: 'Bulk export', message: `${selected.size} users queued for CSV.` })}
          >
            <Download className="h-4 w-4" /> Bulk export ({selected.size})
          </Button>
        </div>
      </div>

      <GlassCard className="p-4 flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-admin-muted" />
          <input
            className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] py-2 pl-10 pr-3 text-sm"
            placeholder="Search name or email…"
            value={q}
            onChange={(e) => {
              setQ(e.target.value)
              setPage(1)
            }}
          />
        </div>
        <select
          className="rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2 text-sm"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value)
            setPage(1)
          }}
        >
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="suspended">Suspended</option>
        </select>
      </GlassCard>

      <GlassCard className="overflow-hidden">
        <div className="overflow-x-auto scrollbar-thin">
          <table className="w-full text-sm min-w-[900px]">
            <thead>
              <tr className="border-b border-white/[0.08] text-left text-xs uppercase tracking-wide text-admin-muted">
                <th className="p-3 w-10">
                  <input type="checkbox" checked={rows.length > 0 && selected.size === rows.length} onChange={toggleAll} />
                </th>
                <th className="p-3">User</th>
                <th className="p-3">Plan</th>
                <th className="p-3">Status</th>
                <th className="p-3">Joined</th>
                <th className="p-3">Last active</th>
                <th className="p-3 text-right">Expenses</th>
                <th className="p-3 text-right">Income</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((u) => (
                <tr key={u.id} className="border-b border-white/[0.04] hover:bg-white/[0.02]">
                  <td className="p-3">
                    <input type="checkbox" checked={selected.has(u.id)} onChange={() => toggleOne(u.id)} />
                  </td>
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-full bg-gradient-primary flex items-center justify-center text-xs font-bold">
                        {u.full_name?.slice(0, 1)}
                      </div>
                      <div>
                        <p className="font-medium">{u.full_name}</p>
                        <p className="text-xs text-admin-muted">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-3 capitalize">{u.subscription}</td>
                  <td className="p-3">
                    <span
                      className={cn(
                        'rounded-full px-2 py-0.5 text-[11px] font-semibold',
                        u.status === 'active' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-rose-500/15 text-rose-300'
                      )}
                    >
                      {u.status}
                    </span>
                  </td>
                  <td className="p-3 text-admin-muted text-xs">{u.joined_at?.slice(0, 10)}</td>
                  <td className="p-3 text-admin-muted text-xs">{u.last_active?.slice(0, 10)}</td>
                  <td className="p-3 text-right tabular-nums">₹{u.total_expenses?.toLocaleString?.() ?? u.total_expenses}</td>
                  <td className="p-3 text-right tabular-nums text-emerald-300">₹{u.total_income?.toLocaleString?.() ?? u.total_income}</td>
                  <td className="p-3 text-right">
                    <div className="flex justify-end gap-1">
                      {u.status === 'active' ? (
                        <button
                          type="button"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] text-rose-300 hover:bg-rose-500/10"
                          title="Suspend"
                          onClick={() => suspend.mutate(u.id)}
                        >
                          <Ban className="h-4 w-4" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] text-emerald-300 hover:bg-emerald-500/10"
                          title="Activate"
                          onClick={() => activate.mutate(u.id)}
                        >
                          <CheckCircle className="h-4 w-4" />
                        </button>
                      )}
                      <button
                        type="button"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] text-admin-muted hover:text-white"
                        title="Edit role"
                        onClick={() => pushToast({ title: 'Role editor', message: `Adjust RBAC for ${u.email}` })}
                      >
                        <UserCog className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between border-t border-white/[0.06] px-4 py-3 text-xs text-admin-muted">
          <span>
            Page {page} / {totalPages} · {data?.total ?? 0} users
          </span>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
              Prev
            </Button>
            <Button variant="ghost" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
              Next
            </Button>
          </div>
        </div>
      </GlassCard>
    </div>
  )
}
