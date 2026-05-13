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
import { useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useFinance } from '../../context/FinanceContext'
import { formatINR } from '../../currency'
import { cn } from '../../lib/cn'
import { useUiStore } from '../../store/uiStore'
import { exportFinanceCsv, importFinanceCsv } from '../../utils/dataPortability'
import NotificationCenter from './NotificationCenter'

export default function TopNavbar() {
  const { user, logout } = useAuth()
  const { expenses, income, budgets, refreshExpenses, refreshIncome, refreshBudgets, refreshSummary } = useFinance()
  const navigate = useNavigate()
  const importRef = useRef(null)
  const toggleSidebar = useUiStore((s) => s.toggleSidebar)
  const notificationsOpen = useUiStore((s) => s.notificationsOpen)
  const setNotificationsOpen = useUiStore((s) => s.setNotificationsOpen)
  const profileOpen = useUiStore((s) => s.profileOpen)
  const setProfileOpen = useUiStore((s) => s.setProfileOpen)
  const pushToast = useUiStore((s) => s.pushToast)
  const [query, setQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []

    const pages = [
      { id: 'page-dashboard', type: 'Page', title: 'Dashboard', detail: 'Mission control and analytics', to: '/' },
      { id: 'page-expenses', type: 'Page', title: 'Expenses', detail: 'Manage expenses', to: '/expenses' },
      { id: 'page-income', type: 'Page', title: 'Income', detail: 'Track income sources', to: '/income' },
      { id: 'page-budgets', type: 'Page', title: 'Budgets', detail: 'Monthly planner and limits', to: '/budgets' },
      { id: 'page-chat', type: 'Page', title: 'AI Assistant', detail: 'Ask FinanceOS Copilot', to: '/chat' },
      { id: 'page-settings', type: 'Page', title: 'Settings', detail: 'Profile and preferences', to: '/settings' },
    ].filter((item) => `${item.title} ${item.detail}`.toLowerCase().includes(q))

    const expenseMatches = expenses
      .filter((item) =>
        [item.category, item.notes, item.merchant_name, item.payment_method, item.tags, item.date]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
          .includes(q)
      )
      .slice(0, 4)
      .map((item) => ({
        id: `expense-${item.id}`,
        type: 'Expense',
        title: item.notes || item.category,
        detail: `${item.category} - ${formatINR(item.amount)} - ${item.date}`,
        to: '/expenses',
      }))

    const incomeMatches = income
      .filter((item) => [item.source, item.notes, item.date].filter(Boolean).join(' ').toLowerCase().includes(q))
      .slice(0, 3)
      .map((item) => ({
        id: `income-${item.id}`,
        type: 'Income',
        title: item.source,
        detail: `${formatINR(item.amount)} - ${item.date}`,
        to: '/income',
      }))

    const budgetMatches = budgets
      .filter((item) => [item.category, item.month, item.limit_amount].filter(Boolean).join(' ').toLowerCase().includes(q))
      .slice(0, 3)
      .map((item) => ({
        id: `budget-${item.id}`,
        type: 'Budget',
        title: `${item.category} budget`,
        detail: `${item.month} - limit ${formatINR(item.limit_amount)}`,
        to: '/budgets',
      }))

    return [...pages, ...expenseMatches, ...incomeMatches, ...budgetMatches].slice(0, 8)
  }, [budgets, expenses, income, query])

  const runSearch = (result) => {
    const trimmed = query.trim()
    if (result?.to) {
      navigate(result.to)
    } else if (searchResults[0]?.to) {
      navigate(searchResults[0].to)
    } else if (trimmed) {
      navigate('/chat', { state: { prompt: trimmed } })
    }
    setQuery('')
    setSearchOpen(false)
  }

  const exportData = async () => {
    try {
      await exportFinanceCsv()
      pushToast({ title: 'Export ready', message: 'Your FinanceOS CSV has been downloaded.' })
    } catch {
      pushToast({ title: 'Export failed', message: 'Unable to download your CSV right now.' })
    } finally {
      setProfileOpen(false)
    }
  }

  const importData = async (file) => {
    if (!file) return
    try {
      const result = await importFinanceCsv(file)
      await Promise.allSettled([refreshExpenses(), refreshIncome(), refreshBudgets(), refreshSummary()])
      const counts = result.counts || {}
      pushToast({
        title: 'Import completed',
        message: `${counts.expense || 0} expenses, ${counts.income || 0} income, ${counts.budget || 0} budgets imported.`,
      })
    } catch (err) {
      pushToast({ title: 'Import failed', message: err?.response?.data?.error || 'Unable to import CSV.' })
    } finally {
      if (importRef.current) importRef.current.value = ''
      setProfileOpen(false)
    }
  }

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
            onChange={(e) => {
              setQuery(e.target.value)
              setSearchOpen(true)
            }}
            onFocus={() => setSearchOpen(true)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                runSearch()
              }
              if (e.key === 'Escape') setSearchOpen(false)
            }}
            placeholder="Search transactions, budgets, or ask AI..."
            className="w-full rounded-2xl border border-white/[0.08] bg-white/[0.04] py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-finance-muted focus:border-indigo-500/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
          <span className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 items-center gap-1 rounded-lg border border-white/[0.08] px-2 py-0.5 text-[10px] text-finance-muted sm:flex">
            <Sparkles className="h-3 w-3 text-indigo-300" /> AI
          </span>

          <AnimatePresence>
            {searchOpen && query.trim() ? (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="absolute left-0 right-0 top-12 z-50 overflow-hidden rounded-2xl border border-white/[0.08] bg-finance-card/95 shadow-glass backdrop-blur-xl"
              >
                {searchResults.length ? (
                  <div className="max-h-80 overflow-y-auto py-2 scrollbar-thin">
                    {searchResults.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        className="flex w-full items-start gap-3 px-3 py-2.5 text-left transition hover:bg-white/[0.05]"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => runSearch(item)}
                      >
                        <span className="mt-0.5 rounded-lg border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 text-[10px] uppercase tracking-wide text-indigo-200">
                          {item.type}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium text-white">{item.title}</span>
                          <span className="block truncate text-xs text-finance-muted">{item.detail}</span>
                        </span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <button
                    type="button"
                    className="flex w-full items-center gap-2 px-3 py-3 text-left text-sm text-finance-muted transition hover:bg-white/[0.05] hover:text-white"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => runSearch()}
                  >
                    <Sparkles className="h-4 w-4 text-indigo-300" />
                    Ask AI about "{query.trim()}"
                  </button>
                )}
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <input
            ref={importRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(e) => importData(e.target.files?.[0])}
          />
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
                  className="absolute right-0 z-50 mt-2 w-56 overflow-hidden rounded-2xl border border-white/[0.08] bg-finance-card/95 shadow-glass backdrop-blur-xl"
                >
                  <div className="border-b border-white/[0.06] px-4 py-3">
                    <p className="text-sm font-semibold">{user?.name || 'FinanceOS member'}</p>
                    <p className="truncate text-xs text-finance-muted">{user?.email}</p>
                  </div>
                  <button
                    type="button"
                    className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-finance-muted hover:bg-white/[0.05] hover:text-white"
                    onClick={exportData}
                  >
                    <Download className="h-4 w-4" /> Export data
                  </button>
                  <button
                    type="button"
                    className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-finance-muted hover:bg-white/[0.05] hover:text-white"
                    onClick={() => importRef.current?.click()}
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
