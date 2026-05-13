import { useQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { Headphones, UserPlus } from 'lucide-react'
import client from '../api/adminClient'
import GlassCard from '../components/ui/GlassCard'
import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import { cn } from '../lib/cn'
import { useAdminUi } from '../store/uiStore'

export default function SupportPage() {
  const pushToast = useAdminUi((s) => s.pushToast)
  const [status, setStatus] = useState('')
  const [priority, setPriority] = useState('')

  const { data } = useQuery({
    queryKey: ['admin-support'],
    queryFn: async () => {
      const { data: d } = await client.get('/support/tickets')
      return d
    },
  })

  const filtered = useMemo(() => {
    let rows = data?.items || []
    if (status) rows = rows.filter((t) => t.status === status)
    if (priority) rows = rows.filter((t) => t.priority === priority)
    return rows
  }, [data, status, priority])

  return (
    <div className="space-y-6">
      <PageHeader
        title="Support management"
        subtitle="Ticket triage, SLAs, staff assignment, and response analytics for FinanceOS customers."
        actions={
          <Button className="text-xs" variant="outline" onClick={() => pushToast({ title: 'Live chat', message: 'Opening shared inbox (demo).' })}>
            <Headphones className="h-4 w-4" /> Live queue
          </Button>
        }
      />

      <GlassCard className="flex flex-wrap items-center gap-3 p-4">
        <select
          className="rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2 text-sm"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">All statuses</option>
          <option value="open">Open</option>
          <option value="in_progress">In progress</option>
          <option value="resolved">Resolved</option>
        </select>
        <select
          className="rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2 text-sm"
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
        >
          <option value="">All priorities</option>
          <option value="P0">P0</option>
          <option value="P1">P1</option>
          <option value="P2">P2</option>
        </select>
        <Button variant="ghost" size="sm" className="text-xs" onClick={() => pushToast({ title: 'Analytics', message: 'Median first response under 42 minutes.' })}>
          Response analytics
        </Button>
      </GlassCard>

      <GlassCard className="overflow-hidden">
        <div className="max-h-[min(70vh,560px)] overflow-auto scrollbar-thin">
          <table className="w-full min-w-[800px] text-sm">
            <thead className="sticky top-0 z-10 bg-admin-card/95 backdrop-blur-md">
              <tr className="border-b border-white/[0.08] text-left text-xs uppercase tracking-wide text-admin-muted">
                <th className="p-3">Ticket</th>
                <th className="p-3">Subject</th>
                <th className="p-3">User</th>
                <th className="p-3">Priority</th>
                <th className="p-3">Status</th>
                <th className="p-3">Assignee</th>
                <th className="p-3 text-right">Updated</th>
                <th className="p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((t) => (
                <tr key={t.id} className="border-b border-white/[0.04] hover:bg-white/[0.02]">
                  <td className="p-3 font-mono text-xs text-admin-muted">{t.id}</td>
                  <td className="p-3 font-medium">{t.subject}</td>
                  <td className="p-3 text-xs text-admin-muted">{t.user}</td>
                  <td className="p-3">
                    <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] text-amber-200">{t.priority}</span>
                  </td>
                  <td className="p-3">
                    <span
                      className={cn(
                        'rounded-full px-2 py-0.5 text-[11px]',
                        t.status === 'open' ? 'bg-emerald-500/15 text-emerald-200' : 'bg-sky-500/15 text-sky-200'
                      )}
                    >
                      {t.status}
                    </span>
                  </td>
                  <td className="p-3 text-xs text-admin-muted">{t.assignee}</td>
                  <td className="p-3 text-right text-xs text-admin-muted">{t.updated}</td>
                  <td className="p-3 text-right">
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 rounded-lg border border-white/[0.08] px-2 py-1 text-[11px] text-admin-muted hover:text-white"
                      onClick={() => pushToast({ title: 'Assigned', message: `${t.id} → you` })}
                    >
                      <UserPlus className="h-3 w-3" /> Assign
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  )
}
