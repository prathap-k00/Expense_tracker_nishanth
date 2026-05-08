import { useEffect, useState } from 'react'
import Navbar from '../components/Navbar'
import client from '../api/client'
import { useFinance } from '../context/FinanceContext'
import { formatINR } from '../currency'

export default function ChatPage() {
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState([])
  const { refreshExpenses, refreshIncome, refreshBudgets, refreshSummary } = useFinance()

  useEffect(() => {
    const loadHistory = async () => {
      const { data } = await client.get('/chatbot/history')
      if (Array.isArray(data) && data.length > 0) {
        setMessages(data.map((row) => ({ role: row.role, content: row.content })))
        return
      }
      setMessages([{ role: 'assistant', content: 'Ask me about spending, savings, or investments.' }])
    }
    loadHistory().catch(() => {
      setMessages([{ role: 'assistant', content: 'Ask me about spending, savings, or investments.' }])
    })
  }, [])

  const send = async (e) => {
    e.preventDefault()
    const trimmedMessage = message.trim()
    if (!trimmedMessage) return

    setMessages((prev) => [...prev, { role: 'user', content: trimmedMessage }])
    const { data } = await client.post('/chatbot/message', { message: trimmedMessage })
    let assistantReply = data.reply
    if (data.actions?.success) {
      const actionType = data.actions.type || ''
      const refreshTasks = [refreshSummary()]
      if (actionType.startsWith('expense_')) {
        refreshTasks.push(refreshExpenses())
      }
      if (actionType.startsWith('income_')) {
        refreshTasks.push(refreshIncome())
      }
      if (actionType.startsWith('budget_')) {
        refreshTasks.push(refreshBudgets())
      }
      await Promise.allSettled(refreshTasks)
      if (typeof data.actions.amount === 'number') {
        assistantReply = `${data.reply}\n\nAmount recorded: ${formatINR(data.actions.amount)}.`
      }
    }
    setMessages((prev) => [...prev, { role: 'assistant', content: assistantReply }])
    setMessage('')
  }

  return (
    <div>
      <Navbar />
      <main className="p-4 space-y-4">
        <h1 className="text-2xl font-semibold">AI Financial Chatbot</h1>
        <form onSubmit={send} className="flex gap-2">
          <input className="flex-1 text-black px-3 py-2 rounded" value={message} onChange={(e) => setMessage(e.target.value)} placeholder='e.g. Add INR 500 food expense' />
          <button className="bg-blue-600 px-3 py-2 rounded">Send</button>
        </form>
        <div className="bg-slate-800 p-4 rounded-lg space-y-3 max-h-[26rem] overflow-y-auto">
          {messages.map((row, idx) => (
            <div key={`${row.role}-${idx}`} className={row.role === 'user' ? 'text-right' : 'text-left'}>
              <p className="text-xs text-slate-400 mb-1">{row.role === 'user' ? 'You' : 'Assistant'}</p>
              <p className="whitespace-pre-wrap">{row.content}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}
