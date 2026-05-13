import { AnimatePresence, motion } from 'framer-motion'
import { LayoutDashboard, MessageSquare, Plus, Receipt, Settings, Users } from 'lucide-react'
import { NavLink, Outlet, useLocation, Link } from 'react-router-dom'
import ToastViewport from '../components/ui/ToastViewport'
import { cn } from '../lib/cn'
import { useAdminUi } from '../store/uiStore'
import AdminSidebar from './AdminSidebar'
import AdminTopbar from './AdminTopbar'

function MobileNav() {
  const items = [
    { to: '/', icon: LayoutDashboard, label: 'Home', end: true },
    { to: '/users', icon: Users, label: 'Users' },
    { to: '/transactions', icon: Receipt, label: 'Tx' },
    { to: '/ai', icon: MessageSquare, label: 'AI' },
    { to: '/settings', icon: Settings, label: 'More' },
  ]
  return (
    <div className="flex w-full justify-around py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={({ isActive }) =>
            cn('flex flex-col items-center gap-0.5 text-[10px]', isActive ? 'text-white' : 'text-admin-muted')
          }
        >
          <item.icon className="h-5 w-5" />
          {item.label}
        </NavLink>
      ))}
    </div>
  )
}

export default function AdminShell() {
  const location = useLocation()
  const sidebarCollapsed = useAdminUi((s) => s.sidebarCollapsed)

  return (
    <div className="min-h-screen bg-admin-bg bg-gradient-mesh">
      <AdminSidebar />
      <div
        className={cn(
          'flex min-h-screen flex-col transition-[padding] duration-300',
          sidebarCollapsed ? 'lg:pl-[72px]' : 'lg:pl-64'
        )}
      >
        <AdminTopbar />
        <main className="flex-1 px-4 py-6 pb-24 lg:px-8 lg:pb-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
      <ToastViewport />
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="fixed bottom-20 right-4 z-40 lg:bottom-8 lg:right-8"
      >
        <div className="flex flex-col items-end gap-2">
          <Link
            to="/notifications"
            className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-primary text-white shadow-glow lg:hidden"
            aria-label="Quick broadcast"
          >
            <Plus className="h-6 w-6" />
          </Link>
        </div>
      </motion.div>
      <nav className="fixed bottom-0 left-0 right-0 z-40 flex border-t border-white/[0.08] bg-admin-sidebar/95 backdrop-blur-xl lg:hidden">
        <MobileNav />
      </nav>
    </div>
  )
}
