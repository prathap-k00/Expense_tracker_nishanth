import { AuthProvider } from './context/AuthContext'
import { FinanceProvider } from './context/FinanceContext'
import AppRoutes from './routes/AppRoutes'

export default function App() {
  return (
    <AuthProvider>
      <FinanceProvider>
        <AppRoutes />
      </FinanceProvider>
    </AuthProvider>
  )
}
