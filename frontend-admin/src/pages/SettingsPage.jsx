import { Database, Mail, Palette, Server, Shield } from 'lucide-react'
import GlassCard from '../components/ui/GlassCard'

const sections = [
  { title: 'Platform', icon: Server, body: 'Region, feature flags, rate limits, and maintenance windows.' },
  { title: 'API & integrations', icon: Database, body: 'Rotate secrets, webhook retries, and third-party broker sandboxes.' },
  { title: 'AI models', icon: Palette, body: 'Ollama base URL, model selection, temperature caps, and safety filters.' },
  { title: 'Email / SMTP', icon: Mail, body: 'Transactional templates, DMARC alignment, and broadcast throttling.' },
  { title: 'Security', icon: Shield, body: 'Session TTL, IP allowlists, and device posture checks.' },
]

export default function SettingsPage() {
  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-semibold">System settings</h1>
        <p className="text-sm text-admin-muted mt-1">Configuration surfaces for the FinanceOS control plane.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {sections.map((s) => (
          <GlassCard key={s.title} className="p-5 hover:border-indigo-500/30 transition-colors">
            <div className="flex items-center gap-3 mb-2">
              <s.icon className="h-5 w-5 text-indigo-200" />
              <p className="font-semibold">{s.title}</p>
            </div>
            <p className="text-sm text-admin-muted leading-relaxed">{s.body}</p>
          </GlassCard>
        ))}
      </div>
    </div>
  )
}
