import { formatINR } from '../currency'

export default function IncomeTable({ income }) {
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
        <thead>
          <tr>
            <th className="text-left">Date</th>
            <th className="text-left">Source</th>
            <th className="text-left">Notes</th>
            <th className="text-right">Amount</th>
          </tr>
        </thead>
        <tbody>
          {income.map((row) => (
            <tr key={row.id} className="border-b border-slate-700">
              <td>{formatDate(row.date)}</td>
              <td>{row.source}</td>
              <td>{row.notes || '-'}</td>
              <td className="text-right">{formatINR(row.amount)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
