/** Build chart datasets from expense / income arrays from API */

export function aggregateByMonth(expenses = [], income = []) {
  const map = {}
  const touch = (key) => {
    if (!map[key]) map[key] = { month: key, expense: 0, income: 0, savings: 0 }
    return map[key]
  }
  for (const e of expenses) {
    const k = (e.date || '').slice(0, 7)
    if (!k) continue
    const row = touch(k)
    row.expense += Number(e.amount || 0)
  }
  for (const i of income) {
    const k = (i.date || '').slice(0, 7)
    if (!k) continue
    const row = touch(k)
    row.income += Number(i.amount || 0)
  }
  const rows = Object.values(map).map((r) => ({
    ...r,
    savings: r.income - r.expense,
  }))
  rows.sort((a, b) => a.month.localeCompare(b.month))
  return rows
}

export function aggregateCategoryPie(expenses = [], monthKey = null) {
  const map = {}
  for (const e of expenses) {
    if (monthKey && (e.date || '').slice(0, 7) !== monthKey) continue
    const k = (e.category || 'Others').trim() || 'Others'
    map[k] = (map[k] || 0) + Number(e.amount || 0)
  }
  return Object.entries(map).map(([name, value]) => ({ name, value: Number(value.toFixed(2)) }))
}

export function dailySpendingSeries(expenses = [], monthKey = null) {
  const map = {}
  for (const e of expenses) {
    const d = (e.date || '').slice(0, 10)
    if (!d) continue
    if (monthKey && (e.date || '').slice(0, 7) !== monthKey) continue
    map[d] = (map[d] || 0) + Number(e.amount || 0)
  }
  return Object.entries(map)
    .map(([day, total]) => ({ day, total: Number(total.toFixed(2)) }))
    .sort((a, b) => a.day.localeCompare(b.day))
}

export function calendarHeatmapDays(expenses = [], yearMonth) {
  /** Returns map day (1-31) -> intensity 0-4 */
  const map = {}
  for (const e of expenses) {
    if ((e.date || '').slice(0, 7) !== yearMonth) continue
    const day = parseInt(String(e.date).slice(8, 10), 10)
    if (!day) continue
    map[day] = (map[day] || 0) + Number(e.amount || 0)
  }
  const vals = Object.values(map)
  const max = Math.max(...vals, 1)
  const out = {}
  for (const [d, v] of Object.entries(map)) {
    const ratio = v / max
    out[d] = ratio < 0.25 ? 1 : ratio < 0.5 ? 2 : ratio < 0.75 ? 3 : 4
  }
  return out
}

export function incomeBySource(income = []) {
  const map = {}
  for (const i of income) {
    const k = (i.source || 'Other').trim() || 'Other'
    map[k] = (map[k] || 0) + Number(i.amount || 0)
  }
  return Object.entries(map).map(([name, value]) => ({ name, value: Number(value.toFixed(2)) }))
}

export function budgetUsageRows(budgets = [], expenses = [], monthKey) {
  const spentByCat = {}
  for (const e of expenses) {
    if ((e.date || '').slice(0, 7) !== monthKey) continue
    const k = (e.category || 'Others').trim().toLowerCase() || 'others'
    spentByCat[k] = (spentByCat[k] || 0) + Number(e.amount || 0)
  }
  return budgets
    .filter((b) => b.month === monthKey)
    .map((b) => {
      const key = (b.category || '').trim().toLowerCase() || 'others'
      const spent = spentByCat[key] || 0
      const limit = Number(b.limit_amount || 0)
      const pct = limit > 0 ? Math.min(100, Math.round((spent / limit) * 1000) / 10) : 0
      return {
        id: b.id,
        category: b.category,
        limit,
        spent,
        pct,
        over: spent > limit,
      }
    })
}

export function currentMonthKey() {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  return `${y}-${m}`
}
