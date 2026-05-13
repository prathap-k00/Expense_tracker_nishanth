import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import client from '../api/adminClient'
import Button from '../components/ui/Button'
import GlassCard from '../components/ui/GlassCard'
import { useAdminUi } from '../store/uiStore'

export default function NotificationsPage() {
  const pushToast = useAdminUi((s) => s.pushToast)
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [audience, setAudience] = useState('all')

  const broadcast = useMutation({
    mutationFn: () => client.post('/notifications/broadcast', { title, message: body, audience }),
    onSuccess: (res) => {
      pushToast({ title: 'Queued', message: `Broadcast “${res.data.title}” to ${res.data.audience}.` })
    },
  })

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-semibold">Notification center</h1>
        <p className="text-sm text-admin-muted mt-1">Push, email, and in-app announcements with severity routing.</p>
      </div>

      <GlassCard className="p-6 space-y-4">
        <label className="block space-y-1 text-xs text-admin-muted">
          Title
          <input className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2 text-sm" value={title} onChange={(e) => setTitle(e.target.value)} />
        </label>
        <label className="block space-y-1 text-xs text-admin-muted">
          Message
          <textarea className="w-full min-h-[120px] rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2 text-sm" value={body} onChange={(e) => setBody(e.target.value)} />
        </label>
        <label className="block space-y-1 text-xs text-admin-muted">
          Audience
          <select className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2 text-sm" value={audience} onChange={(e) => setAudience(e.target.value)}>
            <option value="all">All users</option>
            <option value="pro">Pro+</option>
            <option value="trial">Trials</option>
          </select>
        </label>
        <div className="flex flex-wrap gap-2">
          <Button type="button" onClick={() => broadcast.mutate()} disabled={!title || !body}>
            Send broadcast
          </Button>
          <Button variant="ghost" type="button" onClick={() => pushToast({ title: 'Maintenance', message: 'Template applied.' })}>
            Maintenance preset
          </Button>
        </div>
      </GlassCard>
    </div>
  )
}
