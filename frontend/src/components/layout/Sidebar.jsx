import { AnimatePresence, motion } from 'framer-motion'
import {
  BrainCircuit,
  FileUp,
  LayoutDashboard,
  MessageSquareText,
  PiggyBank,
  Settings,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { cn } from '../../lib/cn'
import { useUiStore } from '../../store/uiStore'
import { useMediaQuery } from '../../hooks/useMediaQuery'

const links = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/expenses', label: 'Expenses', icon: TrendingDown },
  { to: '/income', label: 'Income', icon: TrendingUp },
  { to: '/budgets', label: 'Budgets', icon: PiggyBank },
  { to: '/import', label: 'Import Statement', icon: FileUp },
  { to: '/chat', label: 'AI Assistant', icon: MessageSquareText },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export default function Sidebar() {
  const sidebarOpen = useUiStore((s) => s.sidebarOpen)
  const setSidebarOpen = useUiStore((s) => s.setSidebarOpen)
  const isDesktop = useMediaQuery('(min-width: 1024px)')

  const sidebarBody = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 px-4 py-6">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-primary shadow-glow">
          <Wallet className="h-6 w-6 text-white" />
        </div>
        <div>
          <p className="text-sm font-semibold tracking-tight">FinanceOS</p>
          <p className="text-xs text-finance-muted">AI-native expense intelligence</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3 pb-4">
        {links.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={() => !isDesktop && setSidebarOpen(false)}
            className={({ isActive }) =>
              cn(
                'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200',
                isActive
                  ? 'bg-white/[0.08] text-white shadow-glow-sm border border-white/[0.08]'
                  : 'text-finance-muted hover:bg-white/[0.05] hover:text-white'
              )
            }
          >
            <item.icon className="h-[18px] w-[18px] shrink-0 opacity-90" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4">
        <div className="rounded-2xl border border-indigo-500/20 bg-gradient-to-br from-indigo-500/10 to-violet-600/10 p-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-indigo-200/90">
            <BrainCircuit className="h-4 w-4" />
            Copilot
          </div>
          <p className="mt-2 text-xs leading-relaxed text-finance-muted">
            Ask FinanceOS AI for budgets, taxes, and spending clarity — context-aware to your data.
          </p>
        </div>
      </div>
    </div>
  )

  return (
    <>
      <AnimatePresence>
        {!isDesktop && sidebarOpen ? (
          <motion.button
            type="button"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
            aria-label="Close menu"
            onClick={() => setSidebarOpen(false)}
          />
        ) : null}
      </AnimatePresence>

      <aside
        className={cn(
          'fixed left-0 top-0 z-50 h-full w-72 border-r border-white/[0.06] bg-finance-bg/95 backdrop-blur-2xl transition-transform duration-300 lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        <motion.div initial={false} className="h-full overflow-y-auto scrollbar-thin">
          {sidebarBody}
        </motion.div>
      </aside>
    </>
  )
}
