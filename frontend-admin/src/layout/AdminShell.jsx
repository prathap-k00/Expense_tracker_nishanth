import { Activity, LayoutDashboard, Users } from 'lucide-react'
import { NavLink, Outlet } from 'react-router-dom'
import ToastViewport from '../components/ui/ToastViewport'
import { cn } from '../lib/cn'
import { useAdminUi } from '../store/uiStore'
import AdminSidebar from './AdminSidebar'
import AdminTopbar from './AdminTopbar'

function MobileNav() {
  const items = [
    { to: '/', label: 'Home', icon: LayoutDashboard, end: true },
    { to: '/users', label: 'Users', icon: Users, end: true },
    { to: '/users/active', label: 'Active', icon: Activity, end: true },
  ]
  return (
    <div className="flex w-full justify-around py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] text-xs">
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={({ isActive }) =>
            cn('flex flex-col items-center gap-1 rounded-lg px-2 py-1', isActive ? 'text-white' : 'text-admin-muted')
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
  const sidebarOpen = useAdminUi((s) => s.sidebarOpen)
  const setSidebarOpen = useAdminUi((s) => s.setSidebarOpen)

  return (
    <div className="min-h-screen bg-admin-bg text-white">
      {sidebarOpen ? (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          aria-label="Close menu"
          onClick={() => setSidebarOpen(false)}
        />
      ) : null}
      <AdminSidebar />
      <div className="flex min-h-screen flex-col lg:pl-52">
        <AdminTopbar />
        <main className="flex-1 px-4 py-6 pb-20 lg:px-6 lg:pb-6">
          <Outlet />
        </main>
      </div>
      <ToastViewport />
      <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-white/10 bg-admin-sidebar lg:hidden">
        <MobileNav />
      </nav>
    </div>
  )
}
