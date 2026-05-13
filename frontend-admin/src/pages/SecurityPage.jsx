import { useQuery } from '@tanstack/react-query'
import client from '../api/adminClient'
import GlassCard from '../components/ui/GlassCard'

export default function SecurityPage() {
  const { data } = useQuery({
    queryKey: ['admin-audit'],
    queryFn: async () => {
      const { data: d } = await client.get('/audit')
      return d
    },
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Security & audit</h1>
        <p className="text-sm text-admin-muted mt-1">Immutable admin trail, auth anomalies, and device intelligence.</p>
      </div>
      <GlassCard className="overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/[0.08] text-left text-xs uppercase text-admin-muted">
              <th className="p-3">Actor</th>
              <th className="p-3">Action</th>
              <th className="p-3">IP</th>
              <th className="p-3">Timestamp</th>
            </tr>
          </thead>
          <tbody>
            {(data?.items || []).map((row) => (
              <tr key={row.id} className="border-b border-white/[0.04]">
                <td className="p-3">{row.actor}</td>
                <td className="p-3 font-mono text-xs">{row.action}</td>
                <td className="p-3 text-admin-muted">{row.ip}</td>
                <td className="p-3 text-xs text-admin-muted">{row.ts}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </GlassCard>
    </div>
  )
}
