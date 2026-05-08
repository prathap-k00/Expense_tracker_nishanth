import Navbar from '../components/Navbar'
import IncomeForm from '../components/IncomeForm'
import IncomeTable from '../components/IncomeTable'
import { useFinance } from '../context/FinanceContext'

export default function IncomePage() {
  const { income, addIncome } = useFinance()

  return (
    <div>
      <Navbar />
      <main className="p-4 space-y-4">
        <h1 className="text-2xl font-semibold">Income</h1>
        <IncomeForm onSubmit={addIncome} />
        <IncomeTable income={income} />
      </main>
    </div>
  )
}
