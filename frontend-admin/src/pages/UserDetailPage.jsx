import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useState } from 'react'
import client from '../api/adminClient'
import { formatDate, formatDateTime } from '../lib/formatDateTime'
import { Skeleton } from '../components/ui/Skeleton'
import { cn } from '../lib/cn'
import { useAdminUi } from '../store/uiStore'

export default function UserDetailPage() {
  const { userId } = useParams()
  const id = Number(userId)
  const qc = useQueryClient()
  const navigate = useNavigate()
  const pushToast = useAdminUi((s) => s.pushToast)
  const [pw, setPw] = useState('')
  const [pw2, setPw2] = useState('')

  const { data: user, isLoading } = useQuery({
    queryKey: ['admin-user', id],
    queryFn: async () => {
      const { data: d } = await client.get(`/users/${id}`)
      return d
    },
    enabled: Number.isFinite(id),
  })

  const suspend = useMutation({
    mutationFn: () => client.post(`/users/${id}/suspend`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-user', id] })
      qc.invalidateQueries({ queryKey: ['admin-users'] })
      qc.invalidateQueries({ queryKey: ['admin-users-active'] })
      pushToast({ title: 'Suspended', message: 'User cannot sign in.' })
    },
  })

  const activate = useMutation({
    mutationFn: () => client.post(`/users/${id}/activate`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-user', id] })
      qc.invalidateQueries({ queryKey: ['admin-users'] })
      qc.invalidateQueries({ queryKey: ['admin-users-active'] })
      pushToast({ title: 'Activated', message: 'User restored.' })
    },
  })

  const resetPw = useMutation({
    mutationFn: (password) => client.post(`/users/${id}/reset-password`, { password }),
    onSuccess: () => {
      setPw('')
      setPw2('')
      pushToast({ title: 'Password updated', message: 'User can sign in with the new password.' })
    },
    onError: (err) => {
      const msg = err.response?.data?.error || err.message
      pushToast({ title: 'Reset failed', message: String(msg) })
    },
  })

  if (!Number.isFinite(id)) {
    return <p className="text-sm text-rose-400">Invalid user.</p>
  }

  if (isLoading || !user) return <Skeleton className="h-64 rounded-lg" />

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/users" className="text-sm text-indigo-400 hover:underline">
          ← Users
        </Link>
      </div>

      <div>
        <h2 className="text-lg font-semibold">{user.full_name}</h2>
        <p className="text-sm text-admin-muted">User #{user.id}</p>
      </div>

      <dl className="space-y-2 rounded-lg border border-white/10 bg-admin-card p-4 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-admin-muted">Email</dt>
          <dd>{user.email}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-admin-muted">Role</dt>
          <dd className="font-mono text-xs">{user.role}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-admin-muted">Status</dt>
          <dd className={cn(user.status === 'active' ? 'text-emerald-400' : 'text-rose-400')}>{user.status}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-admin-muted">Joined</dt>
          <dd className="text-xs">{formatDate(user.joined_at)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-admin-muted">Last active</dt>
          <dd className="text-xs">{formatDateTime(user.last_active)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-admin-muted">Total expenses</dt>
          <dd>₹{user.total_expenses?.toLocaleString?.() ?? user.total_expenses}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-admin-muted">Total income</dt>
          <dd>₹{user.total_income?.toLocaleString?.() ?? user.total_income}</dd>
        </div>
      </dl>

      <div className="rounded-lg border border-white/10 bg-admin-card p-4">
        <h3 className="text-sm font-medium">Reset password</h3>
        <p className="mt-1 text-xs text-admin-muted">Sets a new password for this user (min. 6 characters).</p>
        <div className="mt-3 space-y-2">
          <input
            type="password"
            className="w-full rounded-lg border border-white/10 bg-admin-bg px-3 py-2 text-sm"
            placeholder="New password"
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            autoComplete="new-password"
          />
          <input
            type="password"
            className="w-full rounded-lg border border-white/10 bg-admin-bg px-3 py-2 text-sm"
            placeholder="Confirm password"
            value={pw2}
            onChange={(e) => setPw2(e.target.value)}
            autoComplete="new-password"
          />
          <button
            type="button"
            disabled={resetPw.isPending || pw.length < 6 || pw !== pw2}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white hover:bg-indigo-500 disabled:opacity-40"
            onClick={() => {
              if (pw !== pw2) {
                pushToast({ title: 'Mismatch', message: 'Passwords do not match.' })
                return
              }
              resetPw.mutate(pw)
            }}
          >
            {resetPw.isPending ? 'Saving…' : 'Update password'}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {user.status === 'active' ? (
          <button
            type="button"
            className="rounded-lg border border-rose-500/40 px-4 py-2 text-sm text-rose-300 hover:bg-rose-500/10"
            onClick={() => suspend.mutate()}
          >
            Suspend user
          </button>
        ) : (
          <button
            type="button"
            className="rounded-lg border border-emerald-500/40 px-4 py-2 text-sm text-emerald-300 hover:bg-emerald-500/10"
            onClick={() => activate.mutate()}
          >
            Activate user
          </button>
        )}
        <button type="button" className="rounded-lg border border-white/10 px-4 py-2 text-sm hover:bg-white/5" onClick={() => navigate('/users')}>
          Back to list
        </button>
      </div>
    </div>
  )
}
