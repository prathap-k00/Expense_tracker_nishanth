import Navbar from '../components/Navbar'
import ExpenseForm from '../components/ExpenseForm'
import ExpenseTable from '../components/ExpenseTable'
import { useFinance } from '../context/FinanceContext'

export default function ExpensesPage() {
  const { expenses, addExpense } = useFinance()

  return (
    <div>
      <Navbar />
      <main className="p-4 space-y-4">
        <h1 className="text-2xl font-semibold">Expenses</h1>
        <ExpenseForm onSubmit={addExpense} />
        <ExpenseTable expenses={expenses} />
      </main>
    </div>
  )
}
