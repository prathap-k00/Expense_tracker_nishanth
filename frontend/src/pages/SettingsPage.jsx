import { Bell, Download, Moon, Shield, Upload } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader'
import GlassCard from '../components/ui/GlassCard'
import Button from '../components/ui/Button'
import { useUiStore } from '../store/uiStore'

export default function SettingsPage() {
  const pushToast = useUiStore((s) => s.pushToast)

  return (
    <div className="space-y-10 max-w-4xl">
      <PageHeader
        title="Workspace settings"
        subtitle="Control notifications, data portability, and premium FinanceOS behaviors."
      />

      <div className="grid gap-6 md:grid-cols-2">
        <GlassCard className="p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/[0.06] border border-white/[0.08]">
              <Bell className="h-5 w-5 text-indigo-200" />
            </div>
            <div>
              <p className="text-sm font-semibold">Notifications</p>
              <p className="text-xs text-finance-muted">Budget + AI signal routing</p>
            </div>
          </div>
          <label className="flex items-center justify-between rounded-xl border border-white/[0.06] px-3 py-2">
            <span className="text-sm text-finance-muted">Push-style alerts</span>
            <input type="checkbox" defaultChecked className="h-4 w-4 accent-indigo-500" />
          </label>
          <label className="flex items-center justify-between rounded-xl border border-white/[0.06] px-3 py-2">
            <span className="text-sm text-finance-muted">Weekly digest</span>
            <input type="checkbox" defaultChecked className="h-4 w-4 accent-indigo-500" />
          </label>
        </GlassCard>

        <GlassCard className="p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/[0.06] border border-white/[0.08]">
              <Moon className="h-5 w-5 text-indigo-200" />
            </div>
            <div>
              <p className="text-sm font-semibold">Appearance</p>
              <p className="text-xs text-finance-muted">FinanceOS ships dark-first</p>
            </div>
          </div>
          <div className="rounded-xl border border-white/[0.06] px-3 py-3 text-sm text-finance-muted">
            Premium glass theme locked as default — tuned for OLED contrast and reduced fatigue.
          </div>
        </GlassCard>

        <GlassCard className="p-6 space-y-4 md:col-span-2">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/[0.06] border border-white/[0.08]">
              <Shield className="h-5 w-5 text-indigo-200" />
            </div>
            <div>
              <p className="text-sm font-semibold">Privacy & security</p>
              <p className="text-xs text-finance-muted">JWT sessions · scoped analytics</p>
            </div>
          </div>
          <p className="text-sm text-finance-muted leading-relaxed">
            Authentication tokens stay local; FinanceOS never persists card PAN/Aadhaar in this demo stack. Rotate JWT by signing out from the profile menu.
          </p>
        </GlassCard>

        <GlassCard className="p-6 space-y-4 md:col-span-2">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-semibold">Data portability</p>
              <p className="text-xs text-finance-muted">CSV exports · imports</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button
                variant="ghost"
                className="gap-2"
                onClick={() => pushToast({ title: 'Export started', message: 'Preparing CSV bundle.' })}
              >
                <Download className="h-4 w-4" /> Export
              </Button>
              <Button
                variant="outline"
                className="gap-2"
                onClick={() => pushToast({ title: 'Import', message: 'CSV mapping wizard launching soon.' })}
              >
                <Upload className="h-4 w-4" /> Import
              </Button>
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  )
}
