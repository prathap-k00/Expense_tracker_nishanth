import { Menu, PanelLeftOpen } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import ChatInput from '../components/chat/ChatInput'
import ChatSidebar from '../components/chat/ChatSidebar'
import MessageBubble from '../components/chat/MessageBubble'
import GlassCard from '../components/ui/GlassCard'
import client from '../api/client'
import { formatINR } from '../currency'
import { useFinance } from '../context/FinanceContext'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { useUiStore } from '../store/uiStore'

export default function ChatPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const { refreshExpenses, refreshIncome, refreshBudgets, refreshSummary } = useFinance()
  const pushToast = useUiStore((s) => s.pushToast)
  const chatSidebarOpen = useUiStore((s) => s.chatSidebarOpen)
  const setChatSidebarOpen = useUiStore((s) => s.setChatSidebarOpen)
  const isDesktop = useMediaQuery('(min-width: 1280px)')

  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [awaitingAssistant, setAwaitingAssistant] = useState(false)
  const [query, setQuery] = useState('')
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
        setMessages([
          {
            id: 'welcome',
            role: 'assistant',
            content:
              'Hey — I’m your FinanceOS copilot. Ask about spending, savings, taxes, or tell me commands like **Add INR 500 food expense**.',
          },
        ])
      } catch {
        setMessages([
          {
            id: 'welcome',
            role: 'assistant',
            content: 'Ask me about spending, savings, or investments.',
          },
        ])
      }
    }
    loadHistory()
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, awaitingAssistant])

  const visibleMessages = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return messages
    return messages.filter((m) => (m.content || '').toLowerCase().includes(q))
  }, [messages, query])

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

  const send = async () => {
    const trimmed = input.trim()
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

  return (
    <div className="-mx-4 -mt-6 lg:-mx-8 flex min-h-[calc(100vh-6rem)] flex-col overflow-hidden rounded-3xl border border-white/[0.06] bg-black/20 shadow-glass lg:flex-row">
      <ChatSidebar
        mobileOpen={!isDesktop && chatSidebarOpen}
        onClose={() => setChatSidebarOpen(false)}
        onPickPrompt={(text) => {
          setInput(text)
          if (!isDesktop) setChatSidebarOpen(false)
        }}
        messages={messages}
        query={query}
        onSearchChange={setQuery}
      />

      <div className="relative flex min-h-[calc(100vh-7rem)] flex-1 flex-col">
        <div className="flex items-center gap-3 border-b border-white/[0.06] px-4 py-3 backdrop-blur-xl bg-finance-bg/70">
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04] xl:hidden"
            onClick={() => setChatSidebarOpen(true)}
            aria-label="Open conversations"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex flex-col">
            <span className="text-sm font-semibold">FinanceOS Copilot</span>
            <span className="text-[11px] text-finance-muted flex items-center gap-2">
              <PanelLeftOpen className="h-3.5 w-3.5 hidden xl:inline" />
              Context memory · encrypted workspace
            </span>
          </div>
          <GlassCard className="ml-auto hidden md:flex items-center gap-2 rounded-2xl px-3 py-1.5 text-[11px] text-finance-muted border-white/[0.06]">
            Live balances refresh after successful commands
          </GlassCard>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-6 scrollbar-thin">
          <div className="mx-auto flex max-w-5xl flex-col gap-4 pb-40">
            {visibleMessages.map((m) => (
              <MessageBubble key={m.id} role={m.role} content={m.content} pending={false} />
            ))}
            {awaitingAssistant ? <MessageBubble role="assistant" content="" pending /> : null}
            <div ref={bottomRef} />
          </div>
        </div>

        <ChatInput value={input} onChange={setInput} onSubmit={send} busy={busy || awaitingAssistant} />
      </div>
    </div>
  )
}
