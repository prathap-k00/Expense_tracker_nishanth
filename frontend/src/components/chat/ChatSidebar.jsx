import { AnimatePresence, motion } from 'framer-motion'
import {
  Brain,
  LineChart,
  MessageSquare,
  Pin,
  Receipt,
  Search,
  Sparkles,
  SquarePen,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import GlassCard from '../ui/GlassCard'
import { cn } from '../../lib/cn'

const categories = [
  { id: 'expense', label: 'Expense analysis', icon: Receipt },
  { id: 'budget', label: 'Budget planning', icon: Brain },
  { id: 'invest', label: 'Investment advice', icon: LineChart },
  { id: 'tax', label: 'Tax suggestions', icon: Sparkles },
]

export default function ChatSidebar({
  mobileOpen,
  onClose,
  onPickPrompt,
  messages,
  onSearchChange,
  query,
}) {
  const { user } = useAuth()
  const [activeCat, setActiveCat] = useState('expense')

  const prompts = useMemo(() => {
    const map = {
      expense: ['Summarize my top spending lanes', 'Where did I overspend this week?'],
      budget: ['Rebuild my envelopes for next month', 'Which budget should I trim first?'],
      invest: ['How should I diversify surplus savings?', 'Explain rupee-cost averaging simply'],
      tax: ['What proofs should I prep this quarter?', 'Optimize SIPs for tax efficiency'],
    }
    return map[activeCat] || map.expense
  }, [activeCat])

  return (
    <>
      <AnimatePresence>
        {mobileOpen ? (
          <motion.button
            type="button"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm xl:hidden"
            onClick={onClose}
            aria-label="Close chat sidebar"
          />
        ) : null}
      </AnimatePresence>

      <aside
        className={cn(
          'fixed xl:static inset-y-0 left-0 z-50 w-[300px] border-r border-white/[0.06] bg-finance-bg/95 backdrop-blur-2xl transition-transform duration-300 xl:translate-x-0',
          mobileOpen ? 'translate-x-0' : '-translate-x-full xl:translate-x-0'
        )}
      >
        <div className="flex h-full flex-col gap-4 p-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-indigo-200/80">Copilot</p>
              <p className="text-sm font-semibold">Threads</p>
            </div>
            <button
              type="button"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04]"
              onClick={() => onPickPrompt('Hello FinanceOS — give me a snapshot of my finances.')}
              aria-label="New chat prompt"
            >
              <SquarePen className="h-4 w-4" />
            </button>
          </div>

          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-finance-muted" />
            <input
              value={query}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search messages"
              className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] py-2 pl-9 pr-3 text-xs text-white placeholder:text-finance-muted"
            />
          </div>

          <GlassCard className="p-3 space-y-2 border border-white/[0.06]">
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-finance-muted">
              <Pin className="h-3.5 w-3.5" /> Pinned
            </div>
            <button
              type="button"
              className="flex w-full items-center gap-2 rounded-xl bg-white/[0.05] px-3 py-2 text-left text-sm"
              onClick={() => onPickPrompt('Give me a concise finance briefing.')}
            >
              <MessageSquare className="h-4 w-4 text-indigo-200" />
              Primary workspace
            </button>
          </GlassCard>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-finance-muted mb-2">AI lanes</p>
            <div className="space-y-1">
              {categories.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setActiveCat(c.id)}
                  className={cn(
                    'flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm transition',
                    activeCat === c.id
                      ? 'bg-white/[0.08] text-white border border-white/[0.08]'
                      : 'text-finance-muted hover:bg-white/[0.04]'
                  )}
                >
                  <c.icon className="h-4 w-4" />
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto scrollbar-thin space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-finance-muted">Suggested</p>
            {prompts.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => onPickPrompt(p)}
                className="w-full rounded-xl border border-white/[0.06] bg-white/[0.03] px-3 py-2 text-left text-xs text-finance-muted hover:border-indigo-400/40 hover:text-white transition"
              >
                {p}
              </button>
            ))}
            <div className="pt-2 text-[11px] text-finance-muted">
              {messages.length} messages synced · server history
            </div>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-3 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-primary text-sm font-semibold">
              {(user?.name || user?.email || 'U').slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold truncate">{user?.name || 'Member'}</p>
              <p className="text-[11px] text-finance-muted truncate">{user?.email}</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}
