import { LogOut } from 'lucide-react'
import { useAdminAuth } from '../store/authStore'
import { AdminSidebarToggle } from './AdminSidebar'

export default function AdminTopbar() {
  const logout = useAdminAuth((s) => s.logout)
  const displayLabel = useAdminAuth((s) => s.displayLabel || 'Admin')

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-white/10 bg-admin-bg px-4 lg:px-6">
      <AdminSidebarToggle />
      <h1 className="text-sm font-medium text-admin-muted lg:hidden">FinanceOS Admin</h1>
      <div className="ml-auto flex items-center gap-3 text-xs text-admin-muted">
        <span className="hidden sm:inline">{displayLabel}</span>
        <button
          type="button"
          onClick={() => logout()}
          className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-3 py-1.5 text-sm text-white hover:bg-white/5"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </div>
    </header>
  )
}
