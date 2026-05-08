import { formatINR } from '../currency'

export default function ExpenseTable({ expenses }) {
  const formatDate = (value) => {
    if (!value) return '-'
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return value

    const day = String(date.getDate()).padStart(2, '0')
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const year = date.getFullYear()
    return `${day}-${month}-${year}`
  }

  return (
    <div className="overflow-x-auto bg-slate-800 rounded-lg p-4">
      <table className="w-full text-sm">
        <thead><tr><th className="text-left">Date</th><th className="text-left">Category</th><th className="text-left">Notes</th><th className="text-right">Amount</th></tr></thead>
        <tbody>
          {expenses.map(e => (
            <tr key={e.id} className="border-b border-slate-700">
              <td>{formatDate(e.date)}</td><td>{e.category}</td><td>{e.notes || '-'}</td><td className="text-right">{formatINR(e.amount)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
