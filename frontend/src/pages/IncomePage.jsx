import { motion } from 'framer-motion'
import { Wallet } from 'lucide-react'
import IncomeCharts from '../components/income/IncomeCharts'
import IncomeComposer from '../components/income/IncomeComposer'
import IncomeHeatmap from '../components/income/IncomeHeatmap'
import GlassCard from '../components/ui/GlassCard'
import PageHeader from '../components/ui/PageHeader'
import AnimatedCounter from '../components/ui/AnimatedCounter'
import { formatINR } from '../currency'
import { useFinance } from '../context/FinanceContext'
import { useUiStore } from '../store/uiStore'
import { aggregateByMonth, currentMonthKey } from '../utils/analytics'

export default function IncomePage() {
  const { income, expenses, addIncome } = useFinance()
  const pushToast = useUiStore((s) => s.pushToast)
  const mk = currentMonthKey()
  const months = aggregateByMonth(expenses, income)
  const monthRow = months.find((r) => r.month === mk)
  const mtdIncome = monthRow?.income || 0

  return (
    <div className="space-y-10">
      <PageHeader
        title="Income runway"
        subtitle="Salary analytics, recurring streams, and emerald visuals tuned for clarity."
      />

      <div className="grid gap-4 md:grid-cols-3">
        <GlassCard className="p-5 md:col-span-2">
          <p className="text-xs uppercase tracking-[0.2em] text-emerald-200/80">Month-to-date</p>
          <div className="mt-3 flex flex-wrap items-end gap-6">
            <div>
              <p className="text-sm text-finance-muted">Recorded income</p>
              <p className="text-4xl font-semibold text-emerald-300">
                <AnimatedCounter value={mtdIncome} formatter={(v) => formatINR(v)} />
              </p>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.04] px-4 py-3">
              <Wallet className="h-6 w-6 text-emerald-200" />
              <div>
                <p className="text-xs text-finance-muted">Sources tracked</p>
                <p className="text-lg font-semibold">{new Set(income.map((i) => i.source)).size}</p>
              </div>
            </div>
          </div>
        </GlassCard>
        <IncomeHeatmap expenses={expenses} />
      </div>

      <div className="grid gap-8 xl:grid-cols-[360px_1fr]">
        <IncomeComposer
          onSubmit={async (payload) => {
            await addIncome(payload)
            pushToast({ title: 'Income recorded', message: 'Forecast models refreshed.' })
          }}
        />
        <div className="space-y-6">
          <IncomeCharts income={income} expenses={expenses} />

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold">Income history</p>
              <span className="text-xs text-finance-muted">{income.length} entries</span>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {income.length === 0 ? (
                <GlassCard className="p-8 text-center text-sm text-finance-muted md:col-span-2">
                  No income yet — log your primary salary to anchor projections.
                </GlassCard>
              ) : (
                income.map((row, idx) => (
                  <motion.div
                    key={row.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.03 }}
                  >
                    <GlassCard className="p-4 flex flex-col gap-2 border border-emerald-500/10">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold">{row.source}</p>
                          <p className="text-xs text-finance-muted">{row.date}</p>
                        </div>
                        <span className="text-lg font-semibold text-emerald-300">{formatINR(row.amount)}</span>
                      </div>
                      {row.notes ? <p className="text-xs text-finance-muted">{row.notes}</p> : null}
                    </GlassCard>
                  </motion.div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
