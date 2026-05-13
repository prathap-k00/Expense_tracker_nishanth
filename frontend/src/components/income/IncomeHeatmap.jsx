import GlassCard from '../ui/GlassCard'
import { calendarHeatmapDays, currentMonthKey } from '../../utils/analytics'

const LEVEL = ['bg-white/[0.04]', 'bg-emerald-500/15', 'bg-emerald-500/30', 'bg-emerald-400/45', 'bg-emerald-300/55']

export default function IncomeHeatmap({ expenses }) {
  const mk = currentMonthKey()
  const spendDays = calendarHeatmapDays(expenses, mk)
  const [y, m] = mk.split('-').map(Number)
  const daysInMonth = new Date(y, m, 0).getDate()

  return (
    <GlassCard className="p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold">Calendar intensity</p>
          <p className="text-xs text-finance-muted">Expense heat vs quiet days · {mk}</p>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-2 text-[10px] text-finance-muted mb-2">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d) => (
          <span key={d} className="text-center">
            {d}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-2">
        {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
          const level = spendDays[day] || 0
          return (
            <div
              key={day}
              className={`aspect-square rounded-lg border border-white/[0.06] ${LEVEL[level]}`}
              title={`Day ${day}`}
            />
          )
        })}
      </div>
      <p className="mt-3 text-[11px] text-finance-muted">
        Darker emerald shows higher relative spend that day. Income events surface in the ledger cards.
      </p>
    </GlassCard>
  )
}
