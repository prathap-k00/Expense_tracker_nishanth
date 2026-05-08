import { useState } from 'react'

const categories = ['Food', 'Shopping', 'Bills', 'Fuel', 'Travel', 'Entertainment', 'Health', 'Investments', 'Education', 'Others']

export default function BudgetForm({ onSubmit }) {
  const [form, setForm] = useState({
    month: new Date().toISOString().slice(0, 7),
    category: 'Food',
    limit_amount: '',
  })

  const submit = async (e) => {
    e.preventDefault()
    await onSubmit(form)
    setForm({ ...form, limit_amount: '' })
  }

  return (
    <form onSubmit={submit} className="bg-slate-800 p-4 rounded-lg grid grid-cols-1 md:grid-cols-4 gap-3">
      <input
        className="text-black px-2 py-2 rounded"
        type="month"
        value={form.month}
        onChange={(e) => setForm({ ...form, month: e.target.value })}
      />
      <select
        className="text-black px-2 py-2 rounded"
        value={form.category}
        onChange={(e) => setForm({ ...form, category: e.target.value })}
      >
        {categories.map((c) => <option key={c}>{c}</option>)}
      </select>
      <input
        className="text-black px-2 py-2 rounded"
        placeholder="Limit Amount (INR)"
        value={form.limit_amount}
        onChange={(e) => setForm({ ...form, limit_amount: e.target.value })}
      />
      <button className="bg-blue-600 px-3 py-2 rounded md:col-span-1">Add Budget</button>
    </form>
  )
}
