import { Navigate, Route, Routes } from 'react-router-dom'
import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import AppShell from '../components/layout/AppShell'
import { useAuth } from '../context/AuthContext'
import BudgetsPage from '../pages/BudgetsPage'
import ChatPage from '../pages/ChatPage'
import DashboardPage from '../pages/DashboardPage'
import ExpensesPage from '../pages/ExpensesPage'
import ImportBankPage from '../pages/ImportBankPage'
import IncomePage from '../pages/IncomePage'
import LoginPage from '../pages/LoginPage'
import SettingsPage from '../pages/SettingsPage'
import SignupPage from '../pages/SignupPage'
import ForgotPasswordPage from '../pages/ForgotPasswordPage'

const LAST_ROUTE_KEY = 'financeos_last_route'
const PROTECTED_ROUTES = ['/', '/expenses', '/income', '/budgets', '/import', '/chat', '/settings']

function getLastProtectedRoute() {
  try {
    const stored = sessionStorage.getItem(LAST_ROUTE_KEY)
    return PROTECTED_ROUTES.includes(stored) ? stored : '/'
  } catch {
    return '/'
  }
}

function rememberProtectedRoute(pathname) {
  try {
    if (PROTECTED_ROUTES.includes(pathname)) {
      sessionStorage.setItem(LAST_ROUTE_KEY, pathname)
    }
  } catch {
    /* ignore */
  }
}

function ProtectedLayout() {
  const { user } = useAuth()
  const location = useLocation()

  useEffect(() => {
    rememberProtectedRoute(location.pathname)
  }, [location.pathname])

  if (!user) return <Navigate to="/login" replace />
  return <AppShell />
}

function DashboardOrLastRoute() {
  const lastRoute = getLastProtectedRoute()
  if (lastRoute && lastRoute !== '/') {
    return <Navigate to={lastRoute} replace />
  }
  return <DashboardPage />
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />

      <Route path="/" element={<ProtectedLayout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
<Route path="dashboard" element={<DashboardPage />} />
        
        <Route path="expenses" element={<ExpensesPage />} />
        <Route path="income" element={<IncomePage />} />
        <Route path="budgets" element={<BudgetsPage />} />
        <Route path="import" element={<ImportBankPage />} />
        <Route path="chat" element={<ChatPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
