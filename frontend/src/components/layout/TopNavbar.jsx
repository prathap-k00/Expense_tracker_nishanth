import { AnimatePresence, motion } from 'framer-motion'
import {
  Bell,
  ChevronDown,
  Download,
  LogOut,
  Menu,
  Search,
  Sparkles,
  Upload,
  User,
} from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { cn } from '../../lib/cn'
import { useUiStore } from '../../store/uiStore'
import NotificationCenter from './NotificationCenter'

export default function TopNavbar() {
  const { user, logout } = useAuth()
  const toggleSidebar = useUiStore((s) => s.toggleSidebar)
  const notificationsOpen = useUiStore((s) => s.notificationsOpen)
  const setNotificationsOpen = useUiStore((s) => s.setNotificationsOpen)
  const profileOpen = useUiStore((s) => s.profileOpen)
  const setProfileOpen = useUiStore((s) => s.setProfileOpen)
  const pushToast = useUiStore((s) => s.pushToast)
  const [query, setQuery] = useState('')

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-finance-bg/70 backdrop-blur-xl">
      <div className="flex h-16 items-center gap-3 px-4 lg:px-8">
        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-white lg:hidden"
          onClick={toggleSidebar}
          aria-label="Open navigation"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="relative hidden max-w-md flex-1 md:block">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-finance-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search transactions, budgets, or ask AI…"
            className="w-full rounded-2xl border border-white/[0.08] bg-white/[0.04] py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-finance-muted focus:border-indigo-500/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
          <span className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 items-center gap-1 rounded-lg border border-white/[0.08] px-2 py-0.5 text-[10px] text-finance-muted sm:flex">
            <Sparkles className="h-3 w-3 text-indigo-300" /> AI
          </span>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <Link
            to="/chat"
            className="hidden sm:inline-flex items-center gap-2 rounded-2xl bg-gradient-primary px-3 py-2 text-xs font-semibold text-white shadow-glow-sm transition hover:opacity-95"
          >
            <Sparkles className="h-4 w-4" />
            Ask AI
          </Link>

          <div className="relative">
            <button
              type="button"
              onClick={() => setNotificationsOpen(!notificationsOpen)}
              className={cn(
                'relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-white transition hover:bg-white/[0.07]',
                notificationsOpen && 'ring-2 ring-indigo-500/30'
              )}
              aria-label="Notifications"
            >
              <Bell className="h-5 w-5" />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-finance-accent shadow-[0_0_12px_rgba(59,130,246,0.8)]" />
            </button>
            <NotificationCenter open={notificationsOpen} onClose={() => setNotificationsOpen(false)} />
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setProfileOpen(!profileOpen)}
              className="flex items-center gap-2 rounded-2xl border border-white/[0.08] bg-white/[0.04] py-1.5 pl-1.5 pr-2 text-left transition hover:bg-white/[0.07]"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-primary text-sm font-semibold">
                {(user?.name || user?.email || 'U').slice(0, 1).toUpperCase()}
              </span>
              <span className="hidden flex-col sm:flex">
                <span className="text-xs font-medium leading-tight">{user?.name || 'Member'}</span>
                <span className="text-[11px] text-finance-muted">{user?.email || 'financeos.app'}</span>
              </span>
              <ChevronDown className="hidden h-4 w-4 text-finance-muted sm:block" />
            </button>

            <AnimatePresence>
              {profileOpen ? (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  className="absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border border-white/[0.08] bg-finance-card/95 shadow-glass backdrop-blur-xl z-50"
                >
                  <div className="border-b border-white/[0.06] px-4 py-3">
                    <p className="text-sm font-semibold">{user?.name || 'FinanceOS member'}</p>
                    <p className="text-xs text-finance-muted truncate">{user?.email}</p>
                  </div>
                  <button
                    type="button"
                    className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-finance-muted hover:bg-white/[0.05] hover:text-white"
                    onClick={() => {
                      pushToast({ title: 'Export', message: 'CSV export queued — check downloads shortly.' })
                      setProfileOpen(false)
                    }}
                  >
                    <Download className="h-4 w-4" /> Export data
                  </button>
                  <button
                    type="button"
                    className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-finance-muted hover:bg-white/[0.05] hover:text-white"
                    onClick={() => {
                      pushToast({ title: 'Import', message: 'Drag-and-drop CSV coming soon.' })
                      setProfileOpen(false)
                    }}
                  >
                    <Upload className="h-4 w-4" /> Import CSV
                  </button>
                  <Link
                    to="/settings"
                    className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-finance-muted hover:bg-white/[0.05] hover:text-white"
                    onClick={() => setProfileOpen(false)}
                  >
                    <User className="h-4 w-4" /> Settings
                  </Link>
                  <button
                    type="button"
                    className="flex w-full items-center gap-2 border-t border-white/[0.06] px-4 py-2.5 text-sm text-rose-300 hover:bg-rose-500/10"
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
      </div>
    </header>
  )
}
