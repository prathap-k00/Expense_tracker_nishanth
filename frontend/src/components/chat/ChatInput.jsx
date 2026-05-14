import { Loader2, SendHorizontal } from 'lucide-react'
import { cn } from '../../lib/cn'

export default function ChatInput({ value, onChange, onSubmit, busy }) {
  const submit = (e) => {
    e.preventDefault()
    if (!value.trim() || busy) return
    onSubmit()
  }

  return (
    <div className="border-t border-white/[0.06] bg-white/[0.02] px-4 py-3">
      <form onSubmit={submit} className="mx-auto max-w-3xl">
        <div className="flex items-end gap-3">
          <textarea
            rows={1}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Ask about your finances..."
            className={cn(
              'max-h-32 min-h-[44px] flex-1 resize-none rounded-xl border border-white/[0.1] bg-white/[0.04] px-4 py-3 text-sm text-white',
              'placeholder:text-finance-muted/60',
              'focus:border-indigo-400/40 focus:outline-none focus:ring-1 focus:ring-indigo-500/20',
              'scrollbar-thin transition-colors'
            )}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                submit(e)
              }
            }}
          />
          <button
            type="submit"
            disabled={busy || !value.trim()}
            className={cn(
              'flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-xl transition-all duration-200',
              value.trim() && !busy
                ? 'bg-gradient-to-r from-indigo-500 to-violet-600 text-white shadow-glow-sm hover:shadow-glow'
                : 'bg-white/[0.06] text-finance-muted cursor-not-allowed'
            )}
          >
            {busy ? <Loader2 className="h-4.5 w-4.5 animate-spin" /> : <SendHorizontal className="h-4.5 w-4.5" />}
          </button>
        </div>
        <p className="mt-2 text-center text-[10px] text-finance-muted/50">
          AI may make mistakes. Verify important financial information.
        </p>
      </form>
    </div>
  )
}
