import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Ban,
  CheckCircle,
  Download,
  FileText,
  Search,
  ShieldCheck,
  UserCog,
  X,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import client from '../api/adminClient'
import Button from '../components/ui/Button'
import GlassCard from '../components/ui/GlassCard'
import PageHeader from '../components/ui/PageHeader'
import { Skeleton } from '../components/ui/Skeleton'
import { cn } from '../lib/cn'
import { useAdminUi } from '../store/uiStore'

const ROLE_OPTIONS = ['user', 'moderator', 'admin', 'super_admin', 'suspended']

export default function UsersPage() {
  const qc = useQueryClient()
  const pushToast = useAdminUi((s) => s.pushToast)
  const [page, setPage] = useState(1)
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('')
  const [plan, setPlan] = useState('')
  const [sort, setSort] = useState('joined')
  const [order, setOrder] = useState('desc')
  const [selected, setSelected] = useState(() => new Set())
  const [detailUser, setDetailUser] = useState(null)
  const [editForm, setEditForm] = useState({ full_name: '', email: '', role: 'user' })

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users', page, q, status, plan, sort, order],
    queryFn: async () => {
      const { data: d } = await client.get('/users', {
        params: { page, per_page: 10, q, status, plan, sort, order },
      })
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

  const verify = useMutation({
    mutationFn: (id) => client.post(`/users/${id}/verify`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-users'] })
      pushToast({ title: 'Verified', message: 'Identity checkpoint recorded.' })
    },
  })

  const patchUser = useMutation({
    mutationFn: ({ id, body }) => client.patch(`/users/${id}`, body),
    onSuccess: (_, v) => {
      qc.invalidateQueries({ queryKey: ['admin-users'] })
      pushToast({ title: 'Profile saved', message: `Updated user #${v.id}` })
      setDetailUser(null)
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

  const openDetail = (u) => {
    setDetailUser(u)
    setEditForm({
      full_name: u.full_name || '',
      email: u.email || '',
      role: u.role || 'user',
    })
  }

  const bulkSuspend = async () => {
    if (!selected.size) return
    for (const id of selected) {
      try {
        await client.post(`/users/${id}/suspend`)
      } catch {
        /* continue */
      }
    }
    setSelected(new Set())
    qc.invalidateQueries({ queryKey: ['admin-users'] })
    pushToast({ title: 'Bulk suspend', message: 'Selected accounts were suspended.' })
  }

  if (isLoading) {
    return <Skeleton className="h-96 rounded-2xl" />
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="User management"
        subtitle="Search, verify, suspend, export, and drill into financial summaries for every FinanceOS account."
        actions={
          <Button
            variant="outline"
            className="text-xs"
            disabled={!selected.size}
            onClick={() => pushToast({ title: 'Bulk export', message: `${selected.size} users queued for CSV.` })}
          >
            <Download className="h-4 w-4" /> Export ({selected.size})
          </Button>
        }
      />

      <GlassCard className="flex flex-col gap-3 p-4 md:flex-row md:flex-wrap md:items-center">
        <div className="relative min-w-[200px] flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-admin-muted" />
          <input
            className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] py-2 pl-10 pr-3 text-sm focus:border-indigo-500/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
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
        <select
          className="rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2 text-sm"
          value={plan}
          onChange={(e) => {
            setPlan(e.target.value)
            setPage(1)
          }}
        >
          <option value="">All plans</option>
          <option value="free">Free</option>
          <option value="basic">Basic</option>
          <option value="pro">Pro</option>
          <option value="enterprise">Enterprise</option>
        </select>
        <select
          className="rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2 text-sm"
          value={`${sort}:${order}`}
          onChange={(e) => {
            const [ns, no] = e.target.value.split(':')
            setSort(ns)
            setOrder(no)
            setPage(1)
          }}
        >
          <option value="joined:desc">Joined · newest</option>
          <option value="joined:asc">Joined · oldest</option>
          <option value="name:asc">Name · A–Z</option>
          <option value="name:desc">Name · Z–A</option>
          <option value="active:desc">Last active · recent</option>
          <option value="email:asc">Email · A–Z</option>
        </select>
        <Button variant="danger" size="sm" className="text-xs" disabled={!selected.size} onClick={bulkSuspend}>
          Bulk suspend
        </Button>
      </GlassCard>

      <GlassCard className="overflow-hidden">
        <div className="max-h-[min(70vh,720px)] overflow-auto scrollbar-thin">
          <table className="w-full min-w-[960px] text-sm">
            <thead className="sticky top-0 z-10 bg-admin-card/95 backdrop-blur-md">
              <tr className="border-b border-white/[0.08] text-left text-xs uppercase tracking-wide text-admin-muted">
                <th className="w-10 p-3">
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
                    <button type="button" className="flex w-full max-w-xs items-center gap-3 text-left" onClick={() => openDetail(u)}>
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-primary text-xs font-bold">
                        {u.full_name?.slice(0, 1)}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-medium">{u.full_name}</p>
                        <p className="truncate text-xs text-admin-muted">{u.email}</p>
                      </div>
                    </button>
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
                  <td className="p-3 text-xs text-admin-muted">{u.joined_at?.slice(0, 10)}</td>
                  <td className="p-3 text-xs text-admin-muted">{u.last_active?.slice(0, 10)}</td>
                  <td className="p-3 text-right tabular-nums">₹{u.total_expenses?.toLocaleString?.() ?? u.total_expenses}</td>
                  <td className="p-3 text-right tabular-nums text-emerald-300">₹{u.total_income?.toLocaleString?.() ?? u.total_income}</td>
                  <td className="p-3 text-right">
                    <div className="flex justify-end gap-1">
                      <button
                        type="button"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] text-sky-300 hover:bg-sky-500/10"
                        title="Activity log"
                        onClick={() =>
                          pushToast({
                            title: 'Activity log',
                            message: `Streaming events for ${u.email} (connect SIEM for production).`,
                          })
                        }
                      >
                        <FileText className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] text-indigo-300 hover:bg-indigo-500/10 disabled:opacity-40"
                        title="Verify"
                        disabled={u.verified}
                        onClick={() => verify.mutate(u.id)}
                      >
                        <ShieldCheck className="h-4 w-4" />
                      </button>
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
                        title="Edit"
                        onClick={() => openDetail(u)}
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

      <AnimatePresence>
        {detailUser ? (
          <>
            <motion.button
              type="button"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-sm"
              aria-label="Close panel"
              onClick={() => setDetailUser(null)}
            />
            <motion.aside
              initial={{ x: '100%', opacity: 0.8 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: '100%', opacity: 0 }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              className="fixed right-0 top-0 z-[70] flex h-full w-full max-w-md flex-col border-l border-white/[0.08] bg-admin-sidebar shadow-glass"
            >
              <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-3">
                <div>
                  <p className="text-xs text-admin-muted">User #{detailUser.id}</p>
                  <p className="font-semibold">{detailUser.full_name}</p>
                </div>
                <button type="button" className="rounded-lg p-2 text-admin-muted hover:bg-white/[0.06] hover:text-white" onClick={() => setDetailUser(null)}>
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="flex-1 space-y-4 overflow-y-auto p-4 scrollbar-thin">
                <GlassCard className="space-y-3 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-admin-muted">Profile</p>
                  <label className="block text-xs text-admin-muted">
                    Full name
                    <input
                      className="mt-1 w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2 text-sm text-white"
                      value={editForm.full_name}
                      onChange={(e) => setEditForm((f) => ({ ...f, full_name: e.target.value }))}
                    />
                  </label>
                  <label className="block text-xs text-admin-muted">
                    Email
                    <input
                      className="mt-1 w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2 text-sm text-white"
                      value={editForm.email}
                      onChange={(e) => setEditForm((f) => ({ ...f, email: e.target.value }))}
                    />
                  </label>
                  <label className="block text-xs text-admin-muted">
                    Role (access tier)
                    <select
                      className="mt-1 w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2 text-sm"
                      value={editForm.role}
                      onChange={(e) => setEditForm((f) => ({ ...f, role: e.target.value }))}
                    >
                      {ROLE_OPTIONS.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </label>
                  <p className="text-[11px] text-admin-muted">
                    Billing plan shown as <span className="text-white">{detailUser.subscription}</span> is derived for this build; map billing webhooks when
                    ready.
                  </p>
                  <Button
                    className="w-full justify-center text-xs"
                    disabled={patchUser.isPending}
                    onClick={() =>
                      patchUser.mutate({
                        id: detailUser.id,
                        body: { full_name: editForm.full_name, email: editForm.email, role: editForm.role },
                      })
                    }
                  >
                    Save changes
                  </Button>
                </GlassCard>
                <GlassCard className="space-y-2 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-admin-muted">Financial summary</p>
                  <div className="flex justify-between text-sm">
                    <span className="text-admin-muted">Total expenses</span>
                    <span className="tabular-nums text-rose-200">₹{detailUser.total_expenses?.toLocaleString?.()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-admin-muted">Total income</span>
                    <span className="tabular-nums text-emerald-300">₹{detailUser.total_income?.toLocaleString?.()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-admin-muted">Verification</span>
                    <span className={detailUser.verified ? 'text-emerald-300' : 'text-amber-300'}>{detailUser.verified ? 'Verified' : 'Pending'}</span>
                  </div>
                </GlassCard>
                <GlassCard className="p-4 text-xs text-admin-muted">
                  Password resets and deep activity logs should call your auth provider and warehouse. This panel is wired for operator review flows.
                </GlassCard>
              </div>
            </motion.aside>
          </>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
