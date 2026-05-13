import { Download, KeyRound, Save, ShieldCheck, Upload, UserRound } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import Button from '../components/ui/Button'
import GlassCard from '../components/ui/GlassCard'
import PageHeader from '../components/ui/PageHeader'
import { useAuth } from '../context/AuthContext'
import { useFinance } from '../context/FinanceContext'
import { useUiStore } from '../store/uiStore'
import { exportFinanceCsv, importFinanceCsv } from '../utils/dataPortability'

export default function SettingsPage() {
  const { user, updateProfile, changePassword } = useAuth()
  const { refreshExpenses, refreshIncome, refreshBudgets, refreshSummary } = useFinance()
  const pushToast = useUiStore((s) => s.pushToast)
  const fileRef = useRef(null)
  const [profile, setProfile] = useState({ full_name: '', email: '' })
  const [passwords, setPasswords] = useState({
    current_password: '',
    new_password: '',
    confirm_password: '',
  })
  const [profileError, setProfileError] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [importError, setImportError] = useState('')
  const [savingProfile, setSavingProfile] = useState(false)
  const [savingPassword, setSavingPassword] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [importing, setImporting] = useState(false)

  useEffect(() => {
    setProfile({
      full_name: user?.name || '',
      email: user?.email || '',
    })
  }, [user])

  const saveProfile = async (e) => {
    e.preventDefault()
    setProfileError('')
    setSavingProfile(true)
    try {
      await updateProfile(profile)
      pushToast({ title: 'Profile updated', message: 'Your account information was saved.' })
    } catch (err) {
      setProfileError(err?.response?.data?.error || 'Unable to update profile.')
    } finally {
      setSavingProfile(false)
    }
  }

  const savePassword = async (e) => {
    e.preventDefault()
    setPasswordError('')
    if (passwords.new_password !== passwords.confirm_password) {
      setPasswordError('New password and confirmation do not match.')
      return
    }
    setSavingPassword(true)
    try {
      await changePassword({
        current_password: passwords.current_password,
        new_password: passwords.new_password,
      })
      setPasswords({ current_password: '', new_password: '', confirm_password: '' })
      pushToast({ title: 'Password reset', message: 'Use the new password next time you sign in.' })
    } catch (err) {
      setPasswordError(err?.response?.data?.error || 'Unable to reset password.')
    } finally {
      setSavingPassword(false)
    }
  }

  const exportData = async () => {
    setExporting(true)
    try {
      await exportFinanceCsv()
      pushToast({ title: 'Export ready', message: 'Your FinanceOS CSV has been downloaded.' })
    } catch {
      pushToast({ title: 'Export failed', message: 'Unable to download your CSV right now.' })
    } finally {
      setExporting(false)
    }
  }

  const importData = async (file) => {
    if (!file) return
    setImportError('')
    setImporting(true)
    try {
      const result = await importFinanceCsv(file)
      await Promise.allSettled([refreshExpenses(), refreshIncome(), refreshBudgets(), refreshSummary()])
      const counts = result.counts || {}
      pushToast({
        title: 'Import completed',
        message: `${counts.expense || 0} expenses, ${counts.income || 0} income, ${counts.budget || 0} budgets imported.`,
      })
    } catch (err) {
      const details = err?.response?.data?.details
      setImportError(details?.[0] || err?.response?.data?.error || 'Unable to import CSV.')
    } finally {
      setImporting(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  return (
    <div className="max-w-4xl space-y-8">
      <PageHeader
        title="Settings"
        subtitle="Manage your account information and password."
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <GlassCard className="p-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/[0.08] bg-white/[0.06]">
                <UserRound className="h-5 w-5 text-indigo-200" />
              </div>
              <div>
                <p className="text-sm font-semibold">User information</p>
                <p className="text-xs text-finance-muted">Update the name and email shown across FinanceOS.</p>
              </div>
            </div>

            <form className="space-y-4" onSubmit={saveProfile}>
              {profileError ? (
                <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-sm text-rose-100">
                  {profileError}
                </div>
              ) : null}

              <label className="block space-y-1.5 text-xs text-finance-muted">
                Full name
                <input
                  value={profile.full_name}
                  onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
                  className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2.5 text-sm text-white focus:border-indigo-400/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/25"
                  required
                />
              </label>

              <label className="block space-y-1.5 text-xs text-finance-muted">
                Email
                <input
                  type="email"
                  value={profile.email}
                  onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                  className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2.5 text-sm text-white focus:border-indigo-400/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/25"
                  required
                />
              </label>

              <Button type="submit" className="gap-2" disabled={savingProfile}>
                <Save className="h-4 w-4" />
                {savingProfile ? 'Saving...' : 'Save profile'}
              </Button>
            </form>
          </GlassCard>

          <GlassCard className="p-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/[0.08] bg-white/[0.06]">
                <KeyRound className="h-5 w-5 text-indigo-200" />
              </div>
              <div>
                <p className="text-sm font-semibold">Reset password</p>
                <p className="text-xs text-finance-muted">Confirm your current password before setting a new one.</p>
              </div>
            </div>

            <form className="space-y-4" onSubmit={savePassword}>
              {passwordError ? (
                <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-sm text-rose-100">
                  {passwordError}
                </div>
              ) : null}

              <label className="block space-y-1.5 text-xs text-finance-muted">
                Current password
                <input
                  type="password"
                  value={passwords.current_password}
                  onChange={(e) => setPasswords({ ...passwords, current_password: e.target.value })}
                  className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2.5 text-sm text-white focus:border-indigo-400/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/25"
                  autoComplete="current-password"
                  required
                />
              </label>

              <div className="grid gap-4 md:grid-cols-2">
                <label className="block space-y-1.5 text-xs text-finance-muted">
                  New password
                  <input
                    type="password"
                    value={passwords.new_password}
                    onChange={(e) => setPasswords({ ...passwords, new_password: e.target.value })}
                    className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2.5 text-sm text-white focus:border-indigo-400/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/25"
                    autoComplete="new-password"
                    minLength={6}
                    required
                  />
                </label>

                <label className="block space-y-1.5 text-xs text-finance-muted">
                  Confirm new password
                  <input
                    type="password"
                    value={passwords.confirm_password}
                    onChange={(e) => setPasswords({ ...passwords, confirm_password: e.target.value })}
                    className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2.5 text-sm text-white focus:border-indigo-400/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/25"
                    autoComplete="new-password"
                    minLength={6}
                    required
                  />
                </label>
              </div>

              <Button type="submit" className="gap-2" disabled={savingPassword}>
                <KeyRound className="h-4 w-4" />
                {savingPassword ? 'Updating...' : 'Reset password'}
              </Button>
            </form>
          </GlassCard>

          <GlassCard className="p-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/[0.08] bg-white/[0.06]">
                <Download className="h-5 w-5 text-indigo-200" />
              </div>
              <div>
                <p className="text-sm font-semibold">Data portability</p>
                <p className="text-xs text-finance-muted">Export or import expenses, income, and budgets as CSV.</p>
              </div>
            </div>

            {importError ? (
              <div className="mb-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-sm text-rose-100">
                {importError}
              </div>
            ) : null}

            <input
              ref={fileRef}
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              onChange={(e) => importData(e.target.files?.[0])}
            />
            <div className="flex flex-wrap gap-3">
              <Button type="button" variant="ghost" className="gap-2" onClick={exportData} disabled={exporting}>
                <Download className="h-4 w-4" />
                {exporting ? 'Exporting...' : 'Export CSV'}
              </Button>
              <Button
                type="button"
                variant="outline"
                className="gap-2"
                onClick={() => fileRef.current?.click()}
                disabled={importing}
              >
                <Upload className="h-4 w-4" />
                {importing ? 'Importing...' : 'Import CSV'}
              </Button>
            </div>
          </GlassCard>
        </div>

        <GlassCard className="h-fit p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-emerald-400/20 bg-emerald-500/10">
              <ShieldCheck className="h-5 w-5 text-emerald-200" />
            </div>
            <div>
              <p className="text-sm font-semibold">Account status</p>
              <p className="text-xs text-finance-muted">Signed in and protected by JWT.</p>
            </div>
          </div>
          <div className="mt-5 space-y-3 text-sm">
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.03] px-3 py-2">
              <span className="block text-xs text-finance-muted">Name</span>
              <span className="font-medium">{user?.name || 'Member'}</span>
            </div>
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.03] px-3 py-2">
              <span className="block text-xs text-finance-muted">Email</span>
              <span className="font-medium">{user?.email || 'Not available'}</span>
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  )
}
