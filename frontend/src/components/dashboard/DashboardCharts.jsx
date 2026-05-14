import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import GlassCard from '../ui/GlassCard'
import { formatINR } from '../../currency'

const GRID = { stroke: 'rgba(255,255,255,0.06)' }
const AXIS = { stroke: '#9CA3AF', fontSize: 11 }

const PIE_COLORS = ['#6366F1', '#8B5CF6', '#3B82F6', '#10B981', '#F59E0B', '#EC4899', '#14B8A6', '#F97316']

export function SpendingTrendChart({ data }) {
  return (
    <GlassCard className="p-5 h-[320px]">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold">Monthly spending trend</p>
          <p className="text-xs text-finance-muted">Daily cadence · current filter</p>
        </div>
      </div>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="spendFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6366F1" stopOpacity={0.45} />
              <stop offset="100%" stopColor="#6366F1" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid {...GRID} vertical={false} />
          <XAxis dataKey="day" tick={AXIS} tickLine={false} axisLine={false} />
          <YAxis tick={AXIS} tickLine={false} axisLine={false} />
          <Tooltip
            contentStyle={{
              background: '#111827',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '12px',
            }}
            itemStyle={{ color: '#fff' }}
            labelStyle={{ color: '#fff' }}
            formatter={(v) => formatINR(v)}
          />
          <Area type="monotone" dataKey="total" stroke="#818CF8" strokeWidth={2} fill="url(#spendFill)" />
        </AreaChart>
      </ResponsiveContainer>
    </GlassCard>
  )
}

export function CategoryPieChart({ data }) {
  const hasData = Array.isArray(data) && data.some((d) => d.value > 0)
  return (
    <GlassCard className="p-5 h-[320px]">
      <div className="mb-2">
        <p className="text-sm font-semibold">Expense categories</p>
        <p className="text-xs text-finance-muted">Distribution · month</p>
      </div>
      {!hasData ? (
        <div className="flex h-[240px] items-center justify-center text-sm text-finance-muted">
          No category spend this month yet.
        </div>
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" innerRadius={56} outerRadius={88} paddingAngle={3}>
              {data.map((entry, i) => (
                <Cell key={entry.name} fill={PIE_COLORS[i % PIE_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                background: '#111827',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '12px',
              }}
              itemStyle={{ color: '#fff' }}
              labelStyle={{ color: '#fff' }}
              formatter={(v) => formatINR(v)}
            />
            <Legend wrapperStyle={{ fontSize: 11, color: '#9CA3AF' }} />
          </PieChart>
        </ResponsiveContainer>
      )}
    </GlassCard>
  )
}

export function IncomeExpenseBars({ data }) {
  return (
    <GlassCard className="p-5 h-[320px]">
      <div className="mb-4">
        <p className="text-sm font-semibold">Income vs expense</p>
        <p className="text-xs text-finance-muted">Last months · stacked outlook</p>
      </div>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid {...GRID} vertical={false} />
          <XAxis dataKey="month" tick={AXIS} tickLine={false} axisLine={false} />
          <YAxis tick={AXIS} tickLine={false} axisLine={false} />
          <Tooltip
            contentStyle={{
              background: '#111827',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '12px',
            }}
            itemStyle={{ color: '#fff' }}
            labelStyle={{ color: '#fff' }}
            formatter={(v) => formatINR(v)}
          />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          <Bar dataKey="income" fill="#34D399" radius={[6, 6, 0, 0]} barSize={18} />
          <Bar dataKey="expense" fill="#F97316" radius={[6, 6, 0, 0]} barSize={18} />
        </BarChart>
      </ResponsiveContainer>
    </GlassCard>
  )
}

export function SavingsGrowthLine({ data }) {
  return (
    <GlassCard className="p-5 h-[320px]">
      <div className="mb-4">
        <p className="text-sm font-semibold">Savings trajectory</p>
        <p className="text-xs text-finance-muted">Month-end surplus trend</p>
      </div>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid {...GRID} vertical={false} />
          <XAxis dataKey="month" tick={AXIS} tickLine={false} axisLine={false} />
          <YAxis tick={AXIS} tickLine={false} axisLine={false} />
          <Tooltip
            contentStyle={{
              background: '#111827',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '12px',
            }}
            itemStyle={{ color: '#fff' }}
            labelStyle={{ color: '#fff' }}
            formatter={(v) => formatINR(v)}
          />
          <Line type="monotone" dataKey="savings" stroke="#A855F7" strokeWidth={3} dot={{ r: 3 }} />
        </LineChart>
      </ResponsiveContainer>
    </GlassCard>
  )
}
