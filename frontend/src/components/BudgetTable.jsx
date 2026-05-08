import { formatINR } from '../currency'

export default function BudgetTable({ budgets }) {
  return (
    <div className="overflow-x-auto bg-slate-800 rounded-lg p-4">
      <table className="w-full text-sm">
        <thead>
          <tr>
            <th className="text-left">Month</th>
            <th className="text-left">Category</th>
            <th className="text-right">Limit</th>
          </tr>
        </thead>
        <tbody>
          {budgets.map((row) => (
            <tr key={row.id} className="border-b border-slate-700">
              <td>{row.month}</td>
              <td>{row.category}</td>
              <td className="text-right">{formatINR(row.limit_amount)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
