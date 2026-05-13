import { Navigate, Outlet, Route, Routes } from 'react-router-dom'
import AdminShell from '../layout/AdminShell'
import { useAdminAuth } from '../store/authStore'
import AIMonitoringPage from '../pages/AIMonitoringPage'
import DashboardPage from '../pages/DashboardPage'
import LoginPage from '../pages/LoginPage'
import NotificationsPage from '../pages/NotificationsPage'
import ReportsPage from '../pages/ReportsPage'
import RolesPage from '../pages/RolesPage'
import SecurityPage from '../pages/SecurityPage'
import SettingsPage from '../pages/SettingsPage'
import SubscriptionsPage from '../pages/SubscriptionsPage'
import SupportPage from '../pages/SupportPage'
import TransactionsPage from '../pages/TransactionsPage'
import UsersPage from '../pages/UsersPage'

function RequireAdmin() {
  const apiKey = useAdminAuth((s) => s.apiKey)
  if (!apiKey) return <Navigate to="/login" replace />
  return <Outlet />
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<RequireAdmin />}>
        <Route element={<AdminShell />}>
          <Route index element={<DashboardPage />} />
          <Route path="users" element={<UsersPage />} />
          <Route path="transactions" element={<TransactionsPage />} />
          <Route path="ai" element={<AIMonitoringPage />} />
          <Route path="subscriptions" element={<SubscriptionsPage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="roles" element={<RolesPage />} />
          <Route path="security" element={<SecurityPage />} />
          <Route path="support" element={<SupportPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
