import { useState } from 'react'

export default function IncomeForm({ onSubmit }) {
  const [form, setForm] = useState({
    amount: '',
    source: 'Salary',
    date: new Date().toISOString().slice(0, 10),
    notes: '',
  })

  const submit = async (e) => {
    e.preventDefault()
    await onSubmit(form)
    setForm({ ...form, amount: '', notes: '' })
  }

  return (
    <form onSubmit={submit} className="bg-slate-800 p-4 rounded-lg grid grid-cols-1 md:grid-cols-4 gap-3">
      <input
        className="text-black px-2 py-2 rounded"
        placeholder="Amount (INR)"
        value={form.amount}
        onChange={(e) => setForm({ ...form, amount: e.target.value })}
      />
      <input
        className="text-black px-2 py-2 rounded"
        placeholder="Source (e.g. Salary)"
        value={form.source}
        onChange={(e) => setForm({ ...form, source: e.target.value })}
      />
      <input
        className="text-black px-2 py-2 rounded"
        type="date"
        value={form.date}
        onChange={(e) => setForm({ ...form, date: e.target.value })}
      />
      <input
        className="text-black px-2 py-2 rounded"
        placeholder="Notes"
        value={form.notes}
        onChange={(e) => setForm({ ...form, notes: e.target.value })}
      />
      <button className="bg-blue-600 px-3 py-2 rounded md:col-span-4">Add Income</button>
    </form>
  )
}
