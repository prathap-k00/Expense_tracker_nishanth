import { motion } from 'framer-motion'
import { TrendingUp, Wallet, ArrowUpRight, Percent } from 'lucide-react'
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
  const mtdExpense = monthRow?.expense || 0
  const savings = Math.max(0, mtdIncome - mtdExpense)
  const savingsRate = mtdIncome > 0 ? Math.round((savings / mtdIncome) * 100) : 0
  
  const sourcesCount = new Set(income.map((i) => i.source)).size

  return (
    <div className="space-y-8">
      <PageHeader
        title="Income runway"
        subtitle="Salary analytics, recurring streams, and emerald visuals tuned for clarity."
      />

      {/* Top Intelligence Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* MTD Summary Card */}
        <GlassCard className="p-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <TrendingUp className="h-24 w-24 text-emerald-500" />
          </div>
          <div className="relative z-10">
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-400/80">Month-to-date</p>
            <div className="mt-4">
              <p className="text-sm text-finance-muted">Net Income</p>
              <p className="text-4xl font-bold text-emerald-300 mt-1">
                <AnimatedCounter value={mtdIncome} formatter={(v) => formatINR(v)} />
              </p>
            </div>
            
            <div className="mt-8 grid grid-cols-2 gap-4">
              <div className="rounded-2xl bg-white/[0.03] border border-white/[0.06] p-3">
                <div className="flex items-center gap-2 text-xs text-finance-muted mb-1">
                  <Wallet className="h-3.5 w-3.5 text-emerald-400" />
                  Sources
                </div>
                <p className="text-xl font-bold text-white">{sourcesCount}</p>
              </div>
              <div className="rounded-2xl bg-white/[0.03] border border-white/[0.06] p-3">
                <div className="flex items-center gap-2 text-xs text-finance-muted mb-1">
                  <Percent className="h-3.5 w-3.5 text-emerald-400" />
                  Savings Rate
                </div>
                <p className="text-xl font-bold text-white">{savingsRate}%</p>
              </div>
            </div>
          </div>
        </GlassCard>

        {/* Savings Card */}
        <GlassCard className="p-6 flex flex-col relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-5">
            <ArrowUpRight className="h-16 w-16 text-emerald-500" />
          </div>
          
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-widest text-emerald-400/80">Estimated Surplus</p>
            </div>
            <div className="mt-4">
              <p className="text-sm text-finance-muted">Potential Savings</p>
              <p className="text-3xl font-bold text-white mt-1">
                <AnimatedCounter value={savings} formatter={(v) => formatINR(v)} />
              </p>
            </div>
            <p className="mt-4 text-[11px] text-finance-muted leading-relaxed">
              Calculated against a monthly burn of <span className="text-rose-300 font-medium">{formatINR(mtdExpense)}</span>.
            </p>
          </div>

          <div className="mt-8">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-bold text-emerald-400 uppercase">Efficiency</span>
              <span className="text-[10px] font-bold text-white">{savingsRate}%</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-white/[0.05] overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${savingsRate}%` }}
                className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 shadow-[0_0_8px_rgba(16,185,129,0.4)]"
              />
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

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)]" />
                <p className="text-sm font-bold tracking-tight">Income History</p>
              </div>
              <span className="rounded-full bg-white/[0.05] border border-white/[0.08] px-3 py-1 text-[10px] font-bold text-finance-muted uppercase">
                {income.length} Streams
              </span>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {income.length === 0 ? (
                <GlassCard className="p-8 text-center text-sm text-finance-muted md:col-span-2 italic">
                  No income yet — log your primary salary to anchor projections.
                </GlassCard>
              ) : (
                income.slice().reverse().map((row, idx) => (
                  <motion.div
                    key={row.id}
                    initial={{ opacity: 0, scale: 0.98 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: idx * 0.05 }}
                  >
                    <GlassCard className="p-5 flex flex-col gap-3 hover:border-emerald-500/30 transition-colors border-emerald-500/5 group">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 group-hover:scale-110 transition-transform">
                            <Wallet className="h-5 w-5" />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-white/90">{row.source}</p>
                            <p className="text-[11px] text-finance-muted font-medium">{row.date}</p>
                          </div>
                        </div>
                        <span className="text-lg font-bold text-emerald-300 tracking-tight">{formatINR(row.amount)}</span>
                      </div>
                      {row.notes && (
                        <p className="text-xs text-finance-muted leading-relaxed border-t border-white/[0.04] pt-2 italic">
                          "{row.notes}"
                        </p>
                      )}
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
