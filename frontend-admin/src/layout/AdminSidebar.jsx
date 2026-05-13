import { AnimatePresence, motion } from 'framer-motion'
import {
  Activity,
  Bell,
  CreditCard,
  LayoutDashboard,
  Lock,
  Menu,
  MessageSquare,
  PanelLeftClose,
  PanelLeft,
  Receipt,
  Settings,
  Shield,
  Users,
  Headphones,
  FileBarChart,
  Sparkles,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { cn } from '../lib/cn'
import { useAdminUi } from '../store/uiStore'
import { useMediaQuery } from '../hooks/useMediaQuery'

const links = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/users', label: 'Users', icon: Users },
  { to: '/transactions', label: 'Transactions', icon: Receipt },
  { to: '/ai', label: 'AI Monitor', icon: MessageSquare },
  { to: '/subscriptions', label: 'Subscriptions', icon: CreditCard },
  { to: '/reports', label: 'Reports', icon: FileBarChart },
  { to: '/notifications', label: 'Notifications', icon: Bell },
  { to: '/roles', label: 'Roles & RBAC', icon: Lock },
  { to: '/security', label: 'Security', icon: Shield },
  { to: '/support', label: 'Support', icon: Headphones },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export default function AdminSidebar() {
  const { sidebarOpen, setSidebarOpen, sidebarCollapsed, toggleSidebarCollapsed } = useAdminUi()
  const isLg = useMediaQuery('(min-width: 1024px)')
  const width = sidebarCollapsed && isLg ? 'w-[72px]' : 'w-64'

  return (
    <>
      <AnimatePresence>
        {sidebarOpen && !isLg ? (
          <motion.button
            type="button"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
          />
        ) : null}
      </AnimatePresence>

      <aside
        className={cn(
          'fixed left-0 top-0 z-50 h-full border-r border-white/[0.06] bg-admin-sidebar/95 backdrop-blur-xl transition-all duration-300 lg:translate-x-0',
          width,
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        <div className="flex h-16 items-center justify-between gap-2 border-b border-white/[0.06] px-3">
          <div className={cn('flex items-center gap-2 min-w-0', sidebarCollapsed && isLg && 'justify-center w-full')}>
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-primary shadow-glow">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            {!(sidebarCollapsed && isLg) ? (
              <div className="min-w-0">
                <p className="text-sm font-semibold truncate tracking-tight">FinanceOS Admin</p>
                <p className="text-[10px] text-admin-muted uppercase tracking-wider">Control plane</p>
              </div>
            ) : null}
          </div>
          <button
            type="button"
            onClick={toggleSidebarCollapsed}
            className="hidden lg:inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] text-admin-muted hover:text-white"
            aria-label="Toggle sidebar"
          >
            {sidebarCollapsed ? <PanelLeft className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </button>
        </div>

        <nav className="space-y-1 p-2 overflow-y-auto scrollbar-thin h-[calc(100%-4rem)]">
          {links.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => !isLg && setSidebarOpen(false)}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all',
                  isActive
                    ? 'bg-white/[0.1] text-white border border-white/[0.08] shadow-glow'
                    : 'text-admin-muted hover:bg-white/[0.05] hover:text-white',
                  sidebarCollapsed && isLg && 'justify-center px-0'
                )
              }
              title={sidebarCollapsed && isLg ? item.label : undefined}
            >
              <item.icon className="h-[18px] w-[18px] shrink-0" />
              {!(sidebarCollapsed && isLg) ? <span>{item.label}</span> : null}
            </NavLink>
          ))}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 border-t border-white/[0.06] p-3 hidden lg:block">
          <div className={cn('flex items-center gap-2 rounded-xl bg-white/[0.04] px-2 py-2', sidebarCollapsed && 'justify-center')}>
            <Activity className="h-4 w-4 text-emerald-400 shrink-0" />
            {!(sidebarCollapsed && isLg) ? <span className="text-xs text-admin-muted">Live telemetry</span> : null}
          </div>
        </div>
      </aside>
    </>
  )
}

export function AdminSidebarToggle() {
  const { toggleSidebar } = useAdminUi()
  return (
    <button
      type="button"
      className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04]"
      onClick={toggleSidebar}
      aria-label="Menu"
    >
      <Menu className="h-5 w-5" />
    </button>
  )
}
