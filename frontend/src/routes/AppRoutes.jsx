import { Navigate, Route, Routes } from 'react-router-dom'
import LoginPage from '../pages/LoginPage'
import SignupPage from '../pages/SignupPage'
import DashboardPage from '../pages/DashboardPage'
import ExpensesPage from '../pages/ExpensesPage'
import IncomePage from '../pages/IncomePage'
import BudgetsPage from '../pages/BudgetsPage'
import ChatPage from '../pages/ChatPage'
import { useAuth } from '../context/AuthContext'

function Protected({ children }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  return children
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/" element={<Protected><DashboardPage /></Protected>} />
      <Route path="/expenses" element={<Protected><ExpensesPage /></Protected>} />
      <Route path="/income" element={<Protected><IncomePage /></Protected>} />
      <Route path="/budgets" element={<Protected><BudgetsPage /></Protected>} />
      <Route path="/chat" element={<Protected><ChatPage /></Protected>} />
    </Routes>
  )
}
