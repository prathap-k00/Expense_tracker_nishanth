import { Bot, Sparkles, Wallet } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import ChatInput from '../components/chat/ChatInput'
import MessageBubble from '../components/chat/MessageBubble'
import client from '../api/client'
import { formatINR } from '../currency'
import { useFinance } from '../context/FinanceContext'
import { useUiStore } from '../store/uiStore'

const QUICK_PROMPTS = [
  { label: '📊 Spending summary', text: 'Give me a spending summary for this month' },
  { label: '💰 Savings advice', text: 'How can I save more this month?' },
  { label: '📝 Add expense', text: 'Add INR 500 food expense for today' },
  { label: '📈 Budget check', text: 'Am I on track with my budgets?' },
]

export default function ChatPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const { refreshExpenses, refreshIncome, refreshBudgets, refreshSummary } = useFinance()
  const pushToast = useUiStore((s) => s.pushToast)

  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [awaitingAssistant, setAwaitingAssistant] = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => {
    const prompt = location.state?.prompt
    if (typeof prompt === 'string' && prompt.trim()) {
      setInput(prompt)
      navigate(location.pathname, { replace: true, state: null })
    }
  }, [location.pathname, location.state, navigate])

  useEffect(() => {
    const loadHistory = async () => {
      try {
        const { data } = await client.get('/chatbot/history')
        if (Array.isArray(data) && data.length > 0) {
          setMessages(data.map((row, idx) => ({ id: row.id ?? idx, role: row.role, content: row.content })))
          return
        }
      } catch {
        // No history — show empty state
      }
      setMessages([])
    }
    loadHistory()
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, awaitingAssistant])

  const streamText = (fullText, id) => {
    let index = 0
    const timer = setInterval(() => {
      index += 3
      setMessages((prev) =>
        prev.map((m) => (m.id === id ? { ...m, content: fullText.slice(0, Math.min(index, fullText.length)) } : m))
      )
      if (index >= fullText.length) clearInterval(timer)
    }, 18)
  }

  const send = async (text) => {
    const trimmed = (text || input).trim()
    if (!trimmed || busy) return

    const userMsg = {
      id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-u`,
      role: 'user',
      content: trimmed,
    }
    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setBusy(true)
    setAwaitingAssistant(true)

    try {
      const { data } = await client.post('/chatbot/message', { message: trimmed })
      let assistantReply = data.reply
      if (data.actions?.success) {
        const actionType = data.actions.type || ''
        const refreshTasks = [refreshSummary()]
        if (actionType.startsWith('expense_')) refreshTasks.push(refreshExpenses())
        if (actionType.startsWith('income_')) refreshTasks.push(refreshIncome())
        if (actionType.startsWith('budget_')) refreshTasks.push(refreshBudgets())
        await Promise.allSettled(refreshTasks)
        if (typeof data.actions.amount === 'number') {
          assistantReply = `${data.reply}\n\nAmount recorded: ${formatINR(data.actions.amount)}.`
        }
      }

      const assistantId =
        typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-a`
      setMessages((prev) => [...prev, { id: assistantId, role: 'assistant', content: '' }])
      setAwaitingAssistant(false)
      streamText(assistantReply, assistantId)
    } catch (err) {
      setAwaitingAssistant(false)
      const hint = err?.response?.data?.hint || err?.response?.data?.error || 'Unable to reach AI service.'
      pushToast({ title: 'Assistant unavailable', message: hint })
      const assistantId =
        typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-e`
      setMessages((prev) => [
        ...prev,
        {
          id: assistantId,
          role: 'assistant',
          content:
            typeof err?.response?.data?.error === 'string'
              ? err.response.data.error
              : 'Something went wrong — try again shortly.',
        },
      ])
    } finally {
      setBusy(false)
    }
  }

  const isEmpty = messages.length === 0

  return (
    <div className="-mx-4 -mt-6 lg:-mx-8 flex min-h-[calc(100vh-6rem)] flex-col overflow-hidden rounded-3xl border border-white/[0.06] bg-[#0a0a12]">
      {/* Clean header */}
      <div className="flex items-center gap-3 border-b border-white/[0.06] px-5 py-3.5 bg-white/[0.02]">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-glow-sm">
          <Bot className="h-4.5 w-4.5 text-white" />
        </div>
        <div>
          <span className="text-sm font-semibold">AI Assistant</span>
          <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Online
          </span>
        </div>
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto scrollbar-thin">
        {isEmpty && !awaitingAssistant ? (
          /* Empty state — welcome screen */
          <div className="flex h-full flex-col items-center justify-center px-4 py-16">
            <div className="relative mb-6">
              <div className="absolute inset-0 rounded-3xl bg-indigo-500/20 blur-2xl" />
              <div className="relative flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-glow">
                <Sparkles className="h-9 w-9 text-white" />
              </div>
            </div>
            <h2 className="text-xl font-semibold">How can I help you today?</h2>
            <p className="mt-2 max-w-md text-center text-sm text-finance-muted">
              Ask about your spending, get savings tips, add expenses by voice, or check your budget status.
            </p>

            <div className="mt-8 grid w-full max-w-lg gap-3 sm:grid-cols-2">
              {QUICK_PROMPTS.map((p) => (
                <button
                  key={p.text}
                  type="button"
                  onClick={() => send(p.text)}
                  className="group rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4 text-left transition-all duration-200 hover:border-indigo-400/30 hover:bg-white/[0.06]"
                >
                  <p className="text-sm font-medium text-white/90 group-hover:text-white">{p.label}</p>
                  <p className="mt-1 text-xs text-finance-muted line-clamp-1">{p.text}</p>
                </button>
              ))}
            </div>
          </div>
        ) : (
          /* Conversation */
          <div className="mx-auto flex max-w-3xl flex-col gap-5 px-4 py-6 pb-40">
            {messages.map((m) => (
              <MessageBubble key={m.id} role={m.role} content={m.content} pending={false} />
            ))}
            {awaitingAssistant ? <MessageBubble role="assistant" content="" pending /> : null}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {/* Input */}
      <ChatInput value={input} onChange={setInput} onSubmit={() => send()} busy={busy || awaitingAssistant} />
    </div>
  )
}
