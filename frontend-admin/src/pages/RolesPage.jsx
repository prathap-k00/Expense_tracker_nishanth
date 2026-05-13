import { useQuery } from '@tanstack/react-query'
import { Shield } from 'lucide-react'
import client from '../api/adminClient'
import GlassCard from '../components/ui/GlassCard'

export default function RolesPage() {
  const { data } = useQuery({
    queryKey: ['admin-roles'],
    queryFn: async () => {
      const { data: d } = await client.get('/roles')
      return d
    },
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Roles & permissions</h1>
        <p className="text-sm text-admin-muted mt-1">RBAC matrix for FinanceOS operators.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {(data?.roles || []).map((r) => (
          <GlassCard key={r.id} className="p-5 flex gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/[0.06] border border-white/[0.08]">
              <Shield className="h-5 w-5 text-indigo-200" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold">{r.label}</p>
              <p className="text-xs text-admin-muted mt-1">ID: {r.id}</p>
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
