import { Bell, ChevronDown, LineChart, LogOut, Search, Zap } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { useAdminAuth } from '../store/authStore'
import { useAdminUi } from '../store/uiStore'
import { AdminSidebarToggle } from './AdminSidebar'
import { Link } from 'react-router-dom'

export default function AdminTopbar() {
  const logout = useAdminAuth((s) => s.logout)
  const displayLabel = useAdminAuth((s) => s.displayLabel || 'Administrator')
  const role = useAdminAuth((s) => s.role || 'super_admin')
  const pushToast = useAdminUi((s) => s.pushToast)
  const [profileOpen, setProfileOpen] = useState(false)
  const [q, setQ] = useState('')

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-white/[0.06] bg-admin-bg/80 backdrop-blur-xl px-4 lg:px-6">
      <AdminSidebarToggle />
      <div className="relative hidden md:block flex-1 max-w-xl">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-admin-muted" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search users, transactions, tickets…"
          className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] py-2 pl-10 pr-4 text-sm text-white placeholder:text-admin-muted focus:border-indigo-500/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
        />
      </div>
      <div className="ml-auto flex items-center gap-2">
        <Link
          to="/reports"
          className="hidden sm:inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2 text-xs font-medium text-admin-muted hover:text-white"
        >
          <LineChart className="h-4 w-4" /> Analytics
        </Link>
        <Link
          to="/notifications"
          className="hidden sm:inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2 text-xs font-medium text-admin-muted hover:text-white"
        >
          Broadcast
        </Link>
        <button
          type="button"
          className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-admin-muted hover:text-white"
          onClick={() => pushToast({ title: 'Notifications', message: 'No new system alerts.' })}
        >
          <Bell className="h-5 w-5" />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-admin-info" />
        </button>
        <div className="relative">
          <button
            type="button"
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.04] py-1.5 pl-2 pr-2"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-primary">
              <Zap className="h-4 w-4 text-white" />
            </span>
            <span className="hidden sm:block text-left text-xs text-admin-muted leading-tight">
              <span className="block text-white/90">{displayLabel}</span>
              <span className="text-[10px] capitalize opacity-80">{role.replace(/_/g, ' ')}</span>
            </span>
            <ChevronDown className="h-4 w-4 text-admin-muted" />
          </button>
          <AnimatePresence>
            {profileOpen ? (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="absolute right-0 mt-2 w-48 overflow-hidden rounded-xl border border-white/[0.08] bg-admin-card shadow-glass z-50"
              >
                <Link to="/settings" className="block px-3 py-2 text-sm text-admin-muted hover:bg-white/[0.05]" onClick={() => setProfileOpen(false)}>
                  Settings
                </Link>
                <button
                  type="button"
                  className="flex w-full items-center gap-2 px-3 py-2 text-sm text-rose-300 hover:bg-rose-500/10"
                  onClick={() => {
                    logout()
                    setProfileOpen(false)
                  }}
                >
                  <LogOut className="h-4 w-4" /> Sign out
                </button>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
    </header>
  )
}
