import Navbar from '../components/Navbar'
import BudgetForm from '../components/BudgetForm'
import BudgetTable from '../components/BudgetTable'
import { useFinance } from '../context/FinanceContext'

export default function BudgetsPage() {
  const { budgets, addBudget } = useFinance()

  return (
    <div>
      <Navbar />
      <main className="p-4 space-y-4">
        <h1 className="text-2xl font-semibold">Budgets</h1>
        <BudgetForm onSubmit={addBudget} />
        <BudgetTable budgets={budgets} />
      </main>
    </div>
  )
}
