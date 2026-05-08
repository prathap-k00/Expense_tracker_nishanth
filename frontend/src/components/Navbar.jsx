import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { logout } = useAuth()

  return (
    <header className="bg-slate-900 px-4 py-3 flex gap-4 items-center">
      <Link to="/" className="font-semibold">FinanceOS</Link>
      <Link to="/expenses">Expenses</Link>
      <Link to="/income">Income</Link>
      <Link to="/budgets">Budgets</Link>
      <Link to="/chat">AI Chat</Link>
      <button onClick={logout} className="ml-auto bg-red-500 px-3 py-1 rounded">Logout</button>
    </header>
  )
}
