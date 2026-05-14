import { motion } from 'framer-motion'
import ReactMarkdown from 'react-markdown'
import { Bot, User } from 'lucide-react'

const mdComponents = {
  p: ({ children }) => <p className="mb-2 last:mb-0 text-[13.5px] leading-[1.7] text-white/90">{children}</p>,
  strong: ({ children }) => <strong className="font-semibold text-white">{children}</strong>,
  ul: ({ children }) => <ul className="mb-2 list-disc space-y-1 pl-4">{children}</ul>,
  ol: ({ children }) => <ol className="mb-2 list-decimal space-y-1 pl-4">{children}</ol>,
  li: ({ children }) => <li className="text-[13.5px] leading-relaxed">{children}</li>,
  code: ({ inline, children }) =>
    inline ? (
      <code className="rounded-md bg-white/[0.08] px-1.5 py-0.5 text-[13px] text-indigo-200 font-mono">{children}</code>
    ) : (
      <pre className="mb-2 overflow-x-auto rounded-xl border border-white/[0.08] bg-black/40 p-3 text-[13px] text-emerald-200 font-mono">
        <code>{children}</code>
      </pre>
    ),
}

export default function MessageBubble({ role, content, pending }) {
  const isUser = role === 'user'

  if (isUser) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="flex justify-end gap-3"
      >
        <div className="max-w-[min(560px,80%)] rounded-2xl rounded-br-sm bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-3 shadow-lg shadow-indigo-500/10">
          <p className="whitespace-pre-wrap text-[13.5px] leading-relaxed text-white">{content}</p>
        </div>
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/[0.08] mt-0.5">
          <User className="h-4 w-4 text-white/70" />
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="flex gap-3 items-start"
    >
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 mt-0.5 shadow-glow-sm">
        <Bot className="h-4 w-4 text-white" />
      </div>
      <div className="max-w-[min(560px,85%)] rounded-2xl rounded-bl-sm bg-white/[0.05] border border-white/[0.06] px-4 py-3">
        {pending ? (
          <div className="flex items-center gap-1.5 py-1">
            <span className="h-2 w-2 rounded-full bg-indigo-400/60 animate-bounce" style={{ animationDelay: '0ms' }} />
            <span className="h-2 w-2 rounded-full bg-indigo-400/60 animate-bounce" style={{ animationDelay: '150ms' }} />
            <span className="h-2 w-2 rounded-full bg-indigo-400/60 animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
        ) : (
          <ReactMarkdown components={mdComponents}>{content}</ReactMarkdown>
        )}
      </div>
    </motion.div>
  )
}
