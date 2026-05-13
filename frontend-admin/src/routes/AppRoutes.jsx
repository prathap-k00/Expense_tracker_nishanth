import { Navigate, Outlet, Route, Routes } from 'react-router-dom'
import AdminShell from '../layout/AdminShell'
import { useAdminAuth } from '../store/authStore'
import ActiveUsersPage from '../pages/ActiveUsersPage'
import DashboardPage from '../pages/DashboardPage'
import LoginPage from '../pages/LoginPage'
import UserDetailPage from '../pages/UserDetailPage'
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
          <Route path="users/active" element={<ActiveUsersPage />} />
          <Route path="users/:userId" element={<UserDetailPage />} />
          <Route path="users" element={<UsersPage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
