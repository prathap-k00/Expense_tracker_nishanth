import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Bell, Mail, Megaphone, Radio } from 'lucide-react'
import client from '../api/adminClient'
import Button from '../components/ui/Button'
import GlassCard from '../components/ui/GlassCard'
import PageHeader from '../components/ui/PageHeader'
import { useAdminUi } from '../store/uiStore'
import { cn } from '../lib/cn'

const CHANNELS = [
  { id: 'push', label: 'Push', icon: Bell },
  { id: 'email', label: 'Email', icon: Mail },
  { id: 'in_app', label: 'In-app', icon: Megaphone },
  { id: 'sms', label: 'SMS', icon: Radio },
]

const TYPES = [
  { id: 'success', label: 'Success', ring: 'ring-emerald-500/30' },
  { id: 'warning', label: 'Warning', ring: 'ring-amber-500/30' },
  { id: 'error', label: 'Error', ring: 'ring-rose-500/30' },
  { id: 'system', label: 'System', ring: 'ring-sky-500/30' },
]

export default function NotificationsPage() {
  const pushToast = useAdminUi((s) => s.pushToast)
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [audience, setAudience] = useState('all')
  const [channel, setChannel] = useState('push')
  const [severity, setSeverity] = useState('system')

  const broadcast = useMutation({
    mutationFn: () =>
      client.post('/notifications/broadcast', {
        title,
        message: body,
        audience,
        channel,
        severity,
      }),
    onSuccess: (res) => {
      pushToast({
        title: 'Queued',
        message: `Broadcast “${res.data.title || title}” to ${res.data.audience || audience} via ${channel}.`,
      })
    },
  })

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title="Notification center"
        subtitle="Push, email, in-app announcements, maintenance windows, AI alerts, and subscription reminders with severity routing."
      />

      <GlassCard className="space-y-5 p-6">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-admin-muted">Channels</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {CHANNELS.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setChannel(c.id)}
                className={cn(
                  'flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-all',
                  channel === c.id
                    ? 'border-indigo-500/50 bg-indigo-500/15 text-white ring-2 ring-indigo-500/30'
                    : 'border-white/[0.08] bg-white/[0.03] text-admin-muted hover:border-white/[0.14] hover:text-white'
                )}
              >
                <c.icon className="h-4 w-4" />
                {c.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-admin-muted">Severity</p>
          <div className="flex flex-wrap gap-2">
            {TYPES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSeverity(t.id)}
                className={cn(
                  'rounded-full border px-3 py-1 text-xs font-medium transition-all',
                  severity === t.id ? cn('border-white/[0.2] bg-white/[0.08] text-white ring-2', t.ring) : 'border-white/[0.08] text-admin-muted hover:text-white'
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <label className="block space-y-1 text-xs text-admin-muted">
          Title
          <input
            className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2 text-sm focus:border-indigo-500/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </label>
        <label className="block space-y-1 text-xs text-admin-muted">
          Message
          <textarea
            className="min-h-[120px] w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2 text-sm focus:border-indigo-500/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            value={body}
            onChange={(e) => setBody(e.target.value)}
          />
        </label>
        <label className="block space-y-1 text-xs text-admin-muted">
          Audience
          <select
            className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2 text-sm"
            value={audience}
            onChange={(e) => setAudience(e.target.value)}
          >
            <option value="all">All users</option>
            <option value="pro">Pro and above</option>
            <option value="trial">Trials</option>
            <option value="enterprise">Enterprise</option>
          </select>
        </label>
        <div className="flex flex-wrap gap-2">
          <Button type="button" onClick={() => broadcast.mutate()} disabled={!title || !body || broadcast.isPending}>
            Send broadcast
          </Button>
          <Button
            variant="ghost"
            type="button"
            onClick={() => {
              setTitle('Scheduled maintenance')
              setBody('FinanceOS will undergo a brief upgrade window. AI chat may be slower for up to 15 minutes.')
              setSeverity('warning')
              setChannel('in_app')
            }}
          >
            Maintenance preset
          </Button>
          <Button
            variant="outline"
            type="button"
            onClick={() => {
              setTitle('AI safety reminder')
              setBody('Never paste secrets into the assistant. Rotate keys if you believe exposure occurred.')
              setSeverity('system')
              setChannel('email')
            }}
          >
            AI alert preset
          </Button>
        </div>
      </GlassCard>
    </div>
  )
}
