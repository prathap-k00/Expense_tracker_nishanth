import { useState } from 'react'
import { Database, HardDrive, Mail, Palette, Server, Shield } from 'lucide-react'
import GlassCard from '../components/ui/GlassCard'
import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import { useAdminUi } from '../store/uiStore'

const sections = [
  {
    title: 'Platform',
    icon: Server,
    fields: [
      { id: 'region', label: 'Primary region', type: 'text', placeholder: 'ap-south-1' },
      { id: 'maintenance', label: 'Maintenance window', type: 'text', placeholder: 'Sun 02:00 UTC' },
    ],
  },
  {
    title: 'API & integrations',
    icon: Database,
    fields: [
      { id: 'webhook', label: 'Webhook signing secret', type: 'password', placeholder: '••••••••' },
      { id: 'rate', label: 'Global rate limit / min', type: 'text', placeholder: '1200' },
    ],
  },
  {
    title: 'AI models',
    icon: Palette,
    fields: [
      { id: 'model', label: 'Default model', type: 'text', placeholder: 'gpt-4.1-mini' },
      { id: 'temp', label: 'Max temperature', type: 'text', placeholder: '0.7' },
    ],
  },
  {
    title: 'Email / SMTP',
    icon: Mail,
    fields: [
      { id: 'smtp', label: 'SMTP host', type: 'text', placeholder: 'smtp.sendgrid.net' },
      { id: 'from', label: 'From address', type: 'text', placeholder: 'noreply@financeos.app' },
    ],
  },
  {
    title: 'Security',
    icon: Shield,
    fields: [
      { id: 'session', label: 'Session TTL (hours)', type: 'text', placeholder: '72' },
      { id: 'ip', label: 'Admin IP allowlist', type: 'text', placeholder: '203.0.113.0/24' },
    ],
  },
  {
    title: 'Data & cache',
    icon: HardDrive,
    fields: [
      { id: 'backup', label: 'Last backup', type: 'text', placeholder: 'Auto · daily 01:30 UTC' },
      { id: 'cache', label: 'Cache warm TTL (sec)', type: 'text', placeholder: '300' },
    ],
  },
]

export default function SettingsPage() {
  const pushToast = useAdminUi((s) => s.pushToast)
  const [toggles, setToggles] = useState({
    dark: true,
    analytics: true,
    audit: true,
  })

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageHeader
        title="System settings"
        subtitle="Platform configuration, API keys, AI routing, email, security, backups, and cache controls."
      />

      <GlassCard className="grid gap-4 p-5 md:grid-cols-3">
        <div className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2">
          <span className="text-sm">Dark theme</span>
          <button
            type="button"
            className={`relative h-7 w-12 rounded-full transition-colors ${toggles.dark ? 'bg-indigo-500' : 'bg-white/10'}`}
            onClick={() => setToggles((t) => ({ ...t, dark: !t.dark }))}
          >
            <span
              className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-transform ${toggles.dark ? 'left-6' : 'left-1'}`}
            />
          </button>
        </div>
        <div className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2">
          <span className="text-sm">Product analytics</span>
          <button
            type="button"
            className={`relative h-7 w-12 rounded-full transition-colors ${toggles.analytics ? 'bg-emerald-500' : 'bg-white/10'}`}
            onClick={() => setToggles((t) => ({ ...t, analytics: !t.analytics }))}
          >
            <span
              className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-transform ${toggles.analytics ? 'left-6' : 'left-1'}`}
            />
          </button>
        </div>
        <div className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2">
          <span className="text-sm">Audit exports</span>
          <button
            type="button"
            className={`relative h-7 w-12 rounded-full transition-colors ${toggles.audit ? 'bg-sky-500' : 'bg-white/10'}`}
            onClick={() => setToggles((t) => ({ ...t, audit: !t.audit }))}
          >
            <span
              className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-transform ${toggles.audit ? 'left-6' : 'left-1'}`}
            />
          </button>
        </div>
      </GlassCard>

      <div className="grid gap-4 md:grid-cols-2">
        {sections.map((s) => (
          <GlassCard key={s.title} className="space-y-4 p-5 transition-colors hover:border-indigo-500/25">
            <div className="flex items-center gap-3">
              <s.icon className="h-5 w-5 text-indigo-200" />
              <p className="font-semibold">{s.title}</p>
            </div>
            <div className="space-y-3">
              {s.fields.map((f) => (
                <label key={f.id} className="block text-xs text-admin-muted">
                  {f.label}
                  <input
                    className="mt-1 w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2 text-sm text-white focus:border-indigo-500/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    placeholder={f.placeholder}
                    type={f.type}
                  />
                </label>
              ))}
            </div>
            <Button variant="outline" className="w-full justify-center text-xs" onClick={() => pushToast({ title: s.title, message: 'Draft saved locally.' })}>
              Save section
            </Button>
          </GlassCard>
        ))}
      </div>
    </div>
  )
}
