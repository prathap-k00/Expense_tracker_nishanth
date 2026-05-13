import { useQuery } from '@tanstack/react-query'
import { Check, Shield, X } from 'lucide-react'
import client from '../api/adminClient'
import GlassCard from '../components/ui/GlassCard'
import PageHeader from '../components/ui/PageHeader'
import { cn } from '../lib/cn'

const CAPABILITIES = [
  { id: 'users', label: 'Manage users' },
  { id: 'transactions', label: 'Manage transactions' },
  { id: 'analytics', label: 'View analytics' },
  { id: 'ai', label: 'Manage AI' },
  { id: 'subscriptions', label: 'Manage subscriptions' },
  { id: 'reports', label: 'Export reports' },
  { id: 'notifications', label: 'Broadcast' },
  { id: 'roles', label: 'Manage roles' },
  { id: 'security', label: 'Security center' },
  { id: 'support', label: 'Support desk' },
  { id: 'settings', label: 'Settings' },
]

function hasPerm(rolePerms, capId) {
  if (!rolePerms) return false
  if (rolePerms.includes('*')) return true
  return rolePerms.includes(capId)
}

export default function RolesPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-roles'],
    queryFn: async () => {
      const { data: d } = await client.get('/roles')
      return d
    },
  })

  const roles = data?.roles || []

  return (
    <div className="space-y-6">
      <PageHeader
        title="Roles & permissions"
        subtitle="Role-based access control matrix for FinanceOS operators. Wire server enforcement alongside this view."
      />

      {isLoading ? (
        <GlassCard className="h-48 animate-pulse bg-white/[0.04]" />
      ) : (
        <GlassCard className="overflow-x-auto scrollbar-thin">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="border-b border-white/[0.08] text-left text-xs uppercase tracking-wide text-admin-muted">
                <th className="sticky left-0 z-10 bg-admin-card/95 p-3 backdrop-blur">Capability</th>
                {roles.map((r) => (
                  <th key={r.id} className="p-3 text-center font-semibold text-white/90">
                    <div className="flex flex-col items-center gap-1">
                      <Shield className="h-4 w-4 text-indigo-300" />
                      <span className="text-[11px] normal-case tracking-normal">{r.label}</span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {CAPABILITIES.map((cap) => (
                <tr key={cap.id} className="border-b border-white/[0.04] hover:bg-white/[0.02]">
                  <td className="sticky left-0 z-10 bg-admin-card/95 p-3 text-xs font-medium text-admin-muted backdrop-blur">{cap.label}</td>
                  {roles.map((r) => {
                    const ok = hasPerm(r.permissions, cap.id)
                    return (
                      <td key={`${r.id}-${cap.id}`} className="p-3 text-center">
                        <span
                          className={cn(
                            'inline-flex h-8 w-8 items-center justify-center rounded-full border',
                            ok ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300' : 'border-white/[0.06] bg-white/[0.02] text-admin-muted'
                          )}
                        >
                          {ok ? <Check className="h-4 w-4" /> : <X className="h-4 w-4 opacity-40" />}
                        </span>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </GlassCard>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {roles.map((r) => (
          <GlassCard key={r.id} className="flex gap-4 p-5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.06]">
              <Shield className="h-5 w-5 text-indigo-200" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{r.label}</p>
              <p className="mt-1 text-xs text-admin-muted">Role id: {r.id}</p>
              <div className="mt-3 flex flex-wrap gap-1">
                {(r.permissions || []).map((p) => (
                  <span key={p} className="rounded-full bg-white/[0.06] px-2 py-0.5 text-[10px] text-admin-muted">
                    {p}
                  </span>
                ))}
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  )
}
