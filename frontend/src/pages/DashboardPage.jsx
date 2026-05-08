import { useEffect } from 'react'
import Navbar from '../components/Navbar'
import SummaryCards from '../components/SummaryCards'
import { useFinance } from '../context/FinanceContext'

export default function DashboardPage() {
  const { summary, refreshSummary } = useFinance()

  useEffect(() => {
    refreshSummary().catch(() => {})
  }, [])

  return (
    <div>
      <Navbar />
      <main className="p-4 space-y-4">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <SummaryCards summary={summary} />
      </main>
    </div>
  )
}
