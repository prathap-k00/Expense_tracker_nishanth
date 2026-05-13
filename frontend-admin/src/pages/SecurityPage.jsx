import { useQuery } from '@tanstack/react-query'
import { KeyRound, MonitorSmartphone, ShieldAlert } from 'lucide-react'
import { useState } from 'react'
import client from '../api/adminClient'
import GlassCard from '../components/ui/GlassCard'
import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import { cn } from '../lib/cn'
import { useAdminUi } from '../store/uiStore'

const tabs = [
  { id: 'audit', label: 'Audit log' },
  { id: 'logins', label: 'Login activity' },
  { id: 'failed', label: 'Failed logins' },
  { id: 'devices', label: 'Devices' },
  { id: 'alerts', label: 'Alerts' },
]

export default function SecurityPage() {
  const [tab, setTab] = useState('audit')
  const pushToast = useAdminUi((s) => s.pushToast)
  const { data } = useQuery({
    queryKey: ['admin-audit'],
    queryFn: async () => {
      const { data: d } = await client.get('/audit')
      return d
    },
  })

  return (
    <div className="space-y-6">
      <PageHeader
        title="Security & audit"
        subtitle="Immutable admin trail, authentication intelligence, device posture, and anomaly monitoring."
        actions={
          <Button className="text-xs" variant="outline" onClick={() => pushToast({ title: '2FA', message: 'Organization-wide 2FA policy saved (demo).' })}>
            <KeyRound className="h-4 w-4" /> Enforce 2FA
          </Button>
        }
      />

      <div className="flex gap-1 overflow-x-auto rounded-xl border border-white/[0.08] bg-white/[0.03] p-1 scrollbar-thin">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={cn(
              'shrink-0 rounded-lg px-3 py-2 text-xs font-medium transition-all',
              tab === t.id ? 'bg-white/[0.12] text-white shadow-glass' : 'text-admin-muted hover:text-white'
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'audit' ? (
        <GlassCard className="overflow-hidden">
          <div className="max-h-[480px] overflow-auto scrollbar-thin">
            <table className="w-full text-sm">
              <thead className="sticky top-0 z-10 bg-admin-card/95 backdrop-blur-md">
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
          </div>
        </GlassCard>
      ) : null}

      {tab === 'logins' ? (
        <GlassCard className="overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/[0.08] text-left text-xs uppercase text-admin-muted">
                <th className="p-3">User</th>
                <th className="p-3">IP</th>
                <th className="p-3">Device</th>
                <th className="p-3">Result</th>
              </tr>
            </thead>
            <tbody>
              {(data?.login_activity || []).map((row, i) => (
                <tr key={i} className="border-b border-white/[0.04]">
                  <td className="p-3">{row.user}</td>
                  <td className="p-3 text-admin-muted">{row.ip}</td>
                  <td className="p-3 text-xs text-admin-muted">{row.device}</td>
                  <td className="p-3">
                    <span className={row.success ? 'text-emerald-300' : 'text-rose-300'}>{row.success ? 'Success' : 'Blocked'}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </GlassCard>
      ) : null}

      {tab === 'failed' ? (
        <GlassCard className="overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/[0.08] text-left text-xs uppercase text-admin-muted">
                <th className="p-3">IP</th>
                <th className="p-3">Attempts</th>
                <th className="p-3">Hint</th>
                <th className="p-3">Last seen</th>
              </tr>
            </thead>
            <tbody>
              {(data?.failed_logins || []).map((row, i) => (
                <tr key={i} className="border-b border-white/[0.04]">
                  <td className="p-3 font-mono text-xs">{row.ip}</td>
                  <td className="p-3">{row.attempts}</td>
                  <td className="p-3 text-admin-muted">{row.user_hint}</td>
                  <td className="p-3 text-xs text-admin-muted">{row.last_at}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </GlassCard>
      ) : null}

      {tab === 'devices' ? (
        <GlassCard className="overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/[0.08] text-left text-xs uppercase text-admin-muted">
                <th className="p-3">User</th>
                <th className="p-3">Device</th>
                <th className="p-3">Last seen</th>
                <th className="p-3">Trust</th>
              </tr>
            </thead>
            <tbody>
              {(data?.devices || []).map((row, i) => (
                <tr key={i} className="border-b border-white/[0.04]">
                  <td className="p-3">{row.user}</td>
                  <td className="p-3 text-xs text-admin-muted">{row.device}</td>
                  <td className="p-3 text-xs text-admin-muted">{row.last_seen}</td>
                  <td className="p-3">
                    <span className={row.trusted ? 'text-emerald-300' : 'text-amber-300'}>{row.trusted ? 'Trusted' : 'Review'}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </GlassCard>
      ) : null}

      {tab === 'alerts' ? (
        <div className="space-y-3">
          {(data?.security_alerts || []).map((a, i) => (
            <GlassCard key={i} className="flex gap-3 border border-amber-500/20 bg-amber-500/[0.05] p-4">
              <ShieldAlert className="h-5 w-5 shrink-0 text-amber-300" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-amber-200">{a.level}</p>
                <p className="mt-1 text-sm">{a.message}</p>
                <p className="mt-1 text-xs text-admin-muted">{a.at}</p>
              </div>
            </GlassCard>
          ))}
        </div>
      ) : null}

      <GlassCard className="flex items-start gap-3 p-4 text-xs text-admin-muted">
        <MonitorSmartphone className="h-5 w-5 shrink-0 text-indigo-300" />
        IP tracking and suspicious activity monitors should be backed by your edge logs and identity provider. This view is API-ready for those streams.
      </GlassCard>
    </div>
  )
}
