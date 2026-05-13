import { useQuery } from '@tanstack/react-query'
import client from '../api/adminClient'
import GlassCard from '../components/ui/GlassCard'
import { cn } from '../lib/cn'

export default function SupportPage() {
  const { data } = useQuery({
    queryKey: ['admin-support'],
    queryFn: async () => {
      const { data: d } = await client.get('/support/tickets')
      return d
    },
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Support operations</h1>
        <p className="text-sm text-admin-muted mt-1">Ticket triage, SLAs, and staff assignment.</p>
      </div>
      <div className="grid gap-4">
        {(data?.items || []).map((t) => (
          <GlassCard key={t.id} className="p-4 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs text-admin-muted">{t.id}</p>
              <p className="font-semibold">{t.subject}</p>
              <p className="text-sm text-admin-muted">{t.user}</p>
            </div>
            <div className="flex gap-2 items-center">
              <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] text-amber-200">{t.priority}</span>
              <span
                className={cn(
                  'rounded-full px-2 py-0.5 text-[11px]',
                  t.status === 'open' ? 'bg-emerald-500/15 text-emerald-200' : 'bg-sky-500/15 text-sky-200'
                )}
              >
                {t.status}
              </span>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  )
}
