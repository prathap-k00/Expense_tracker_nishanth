import { useState } from 'react'

const categories = ['Food','Shopping','Bills','Fuel','Travel','Entertainment','Health','Investments','Education','Others']

export default function ExpenseForm({ onSubmit }) {
  const [form, setForm] = useState({ amount: '', category: 'Food', date: new Date().toISOString().slice(0,10), notes: '' })

  const submit = async (e) => {
    e.preventDefault()
    await onSubmit(form)
    setForm({ ...form, amount: '', notes: '' })
  }

  return (
    <form onSubmit={submit} className="bg-slate-800 p-4 rounded-lg grid grid-cols-1 md:grid-cols-4 gap-3">
      <input className="text-black px-2 py-2 rounded" placeholder="Amount (INR)" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
      <select className="text-black px-2 py-2 rounded" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
        {categories.map(c => <option key={c}>{c}</option>)}
      </select>
      <input className="text-black px-2 py-2 rounded" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
      <input className="text-black px-2 py-2 rounded" placeholder="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
      <button className="bg-blue-600 px-3 py-2 rounded md:col-span-4">Add Expense</button>
    </form>
  )
}
