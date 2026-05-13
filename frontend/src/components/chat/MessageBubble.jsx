import { motion } from 'framer-motion'
import ReactMarkdown from 'react-markdown'
import { Bot } from 'lucide-react'

const mdComponents = {
  p: ({ children }) => <p className="mb-2 last:mb-0 text-sm leading-relaxed text-white/90">{children}</p>,
  strong: ({ children }) => <strong className="font-semibold text-white">{children}</strong>,
  ul: ({ children }) => <ul className="mb-2 list-disc space-y-1 pl-4">{children}</ul>,
  ol: ({ children }) => <ol className="mb-2 list-decimal space-y-1 pl-4">{children}</ol>,
  li: ({ children }) => <li className="text-sm leading-relaxed">{children}</li>,
  code: ({ inline, children }) =>
    inline ? (
      <code className="rounded-md bg-black/50 px-1.5 py-0.5 text-[13px] text-indigo-100">{children}</code>
    ) : (
      <pre className="mb-2 overflow-x-auto rounded-xl border border-white/[0.08] bg-black/40 p-3 text-[13px] text-emerald-100">
        <code>{children}</code>
      </pre>
    ),
}

export default function MessageBubble({ role, content, pending }) {
  const isUser = role === 'user'

  if (isUser) {
    return (
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex justify-end">
        <div className="max-w-[min(680px,85%)] rounded-3xl rounded-br-md bg-gradient-primary px-4 py-3 text-sm leading-relaxed shadow-glow text-white">
          <p className="whitespace-pre-wrap">{content}</p>
          <p className="mt-2 text-[10px] text-white/70 text-right">You</p>
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex gap-3 items-start">
      <div className="relative mt-1">
        <div className="absolute inset-0 rounded-2xl bg-indigo-500/40 blur-xl animate-pulseGlow" />
        <div className="relative flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-primary shadow-glow ring-2 ring-indigo-400/40">
          <Bot className="h-5 w-5 text-white" />
        </div>
      </div>
      <div className="max-w-[min(760px,90%)] rounded-3xl rounded-bl-md glass-panel px-4 py-3 text-sm leading-relaxed border border-white/[0.08]">
        {pending ? (
          <span className="inline-flex gap-1 text-finance-muted">
            <span className="animate-pulse">Thinking</span>
            <span className="animate-pulse delay-75">.</span>
            <span className="animate-pulse delay-150">.</span>
            <span className="animate-pulse delay-200">.</span>
          </span>
        ) : (
          <ReactMarkdown components={mdComponents}>{content}</ReactMarkdown>
        )}
        <p className="mt-3 text-[10px] text-finance-muted">FinanceOS AI · memory synced</p>
      </div>
    </motion.div>
  )
}
