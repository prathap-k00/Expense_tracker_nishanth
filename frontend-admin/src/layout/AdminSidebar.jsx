import { Activity, LayoutDashboard, Menu, Users } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { cn } from '../lib/cn'
import { useAdminUi } from '../store/uiStore'

const links = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/users', label: 'Users', icon: Users, end: true },
  { to: '/users/active', label: 'Active users', icon: Activity, end: true },
]

export default function AdminSidebar() {
  const { sidebarOpen, setSidebarOpen } = useAdminUi()

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 z-50 h-full w-52 border-r border-white/10 bg-admin-sidebar lg:translate-x-0',
        sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      )}
    >
      <div className="flex h-14 items-center border-b border-white/10 px-4">
        <p className="text-sm font-semibold">FinanceOS</p>
        <span className="ml-2 rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-admin-muted">Admin</span>
      </div>
      <nav className="flex flex-col gap-0.5 p-2">
        {links.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-2 rounded-lg px-3 py-2 text-sm',
                isActive ? 'bg-indigo-600 text-white' : 'text-admin-muted hover:bg-white/5 hover:text-white'
              )
            }
          >
            <item.icon className="h-4 w-4 shrink-0" />
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}

export function AdminSidebarToggle() {
  const { toggleSidebar } = useAdminUi()
  return (
    <button
      type="button"
      className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10"
      onClick={toggleSidebar}
      aria-label="Menu"
    >
      <Menu className="h-5 w-5" />
    </button>
  )
}
