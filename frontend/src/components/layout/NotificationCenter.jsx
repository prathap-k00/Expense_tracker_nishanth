import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '../../lib/cn'

const MOCK = [
  {
    id: '1',
    title: 'Budget threshold',
    body: 'Food spending crossed 85% of your monthly cap.',
    time: '2m ago',
    unread: true,
  },
  {
    id: '2',
    title: 'AI insight ready',
    body: 'New savings suggestions based on last week’s transactions.',
    time: '1h ago',
    unread: true,
  },
  {
    id: '3',
    title: 'Subscription scan',
    body: 'Detected 3 recurring charges totaling ₹2,150.',
    time: 'Yesterday',
    unread: false,
  },
]

export default function NotificationCenter({ open, onClose }) {
  return (
    <AnimatePresence>
      {open ? (
        <>
          <button type="button" className="fixed inset-0 z-40 lg:hidden" aria-label="Close" onClick={onClose} />
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="absolute right-0 top-full z-50 mt-2 w-[min(100vw-2rem,380px)] overflow-hidden rounded-2xl border border-white/[0.08] bg-finance-card/95 shadow-glass backdrop-blur-xl"
          >
            <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-3">
              <div>
                <p className="text-sm font-semibold">Notifications</p>
                <p className="text-xs text-finance-muted">Signals from AI & budgets</p>
              </div>
              <Sparkles className="h-4 w-4 text-indigo-300" />
            </div>
            <div className="max-h-80 overflow-y-auto scrollbar-thin">
              {MOCK.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  className={cn(
                    'flex w-full flex-col gap-1 border-b border-white/[0.04] px-4 py-3 text-left transition hover:bg-white/[0.04]',
                    n.unread && 'bg-indigo-500/[0.06]'
                  )}
                  onClick={onClose}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium text-white">{n.title}</p>
                    <span className="text-[11px] text-finance-muted whitespace-nowrap">{n.time}</span>
                  </div>
                  <p className="text-xs text-finance-muted leading-snug">{n.body}</p>
                </button>
              ))}
            </div>
            <Link
              to="/chat"
              className="flex items-center justify-between px-4 py-3 text-xs font-semibold text-indigo-200 hover:bg-white/[0.04]"
              onClick={onClose}
            >
              Open AI assistant
              <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.div>
        </>
      ) : null}
    </AnimatePresence>
  )
}
