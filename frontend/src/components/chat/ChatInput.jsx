import { AnimatePresence, motion } from 'framer-motion'
import { Loader2, Mic, Paperclip, SendHorizontal, Smile } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import Button from '../ui/Button'
import { cn } from '../../lib/cn'

const EMOJIS = ['😀', '🚀', '💸', '📊', '✅', '⚠️', '💡', '🔔', '🧠', '💳', '🎯', '📈']

export default function ChatInput({ value, onChange, onSubmit, busy }) {
  const [emojiOpen, setEmojiOpen] = useState(false)
  const fileRef = useRef(null)
  const recognitionRef = useRef(null)

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop?.()
      } catch {
        /* ignore */
      }
    }
  }, [])

  const startVoice = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) return
    const rec = new SpeechRecognition()
    rec.lang = 'en-IN'
    rec.interimResults = false
    rec.onresult = (event) => {
      const text = event.results[0][0].transcript
      onChange(value ? `${value} ${text}` : text)
    }
    rec.start()
    recognitionRef.current = rec
  }

  const submit = (e) => {
    e.preventDefault()
    if (!value.trim() || busy) return
    onSubmit()
  }

  return (
    <div className="pointer-events-none sticky bottom-0 left-0 right-0 pb-2 pt-4">
      <div className="pointer-events-auto mx-auto max-w-5xl">
        <AnimatePresence>
          {emojiOpen ? (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="mb-3 grid grid-cols-6 gap-2 rounded-2xl border border-white/[0.08] bg-finance-card/95 p-3 shadow-glass"
            >
              {EMOJIS.map((em) => (
                <button
                  key={em}
                  type="button"
                  className="rounded-xl py-2 text-lg hover:bg-white/[0.06]"
                  onClick={() => {
                    onChange(`${value}${em}`)
                    setEmojiOpen(false)
                  }}
                >
                  {em}
                </button>
              ))}
            </motion.div>
          ) : null}
        </AnimatePresence>

        <form
          onSubmit={submit}
          className="relative overflow-hidden rounded-3xl border border-white/[0.12] bg-white/[0.05] backdrop-blur-2xl shadow-glass"
        >
          <div className="pointer-events-none absolute inset-x-0 -top-10 h-20 bg-gradient-to-b from-indigo-500/15 to-transparent blur-3xl" />
          <div className="relative flex items-end gap-2 p-3">
            <input ref={fileRef} type="file" className="hidden" onChange={() => {}} />
            <button
              type="button"
              className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-white/[0.08] bg-white/[0.04] text-finance-muted hover:text-white transition"
              onClick={() => fileRef.current?.click()}
              aria-label="Attach"
            >
              <Paperclip className="h-5 w-5" />
            </button>
            <button
              type="button"
              className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-white/[0.08] bg-white/[0.04] text-finance-muted hover:text-white transition"
              onClick={() => setEmojiOpen((v) => !v)}
              aria-label="Emoji"
            >
              <Smile className="h-5 w-5" />
            </button>
            <textarea
              rows={1}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder="Message FinanceOS AI…"
              className={cn(
                'max-h-40 min-h-[48px] flex-1 resize-none rounded-2xl border border-white/[0.08] bg-black/30 px-4 py-3 text-sm text-white placeholder:text-finance-muted focus:border-indigo-400/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/25 scrollbar-thin'
              )}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  submit(e)
                }
              }}
            />
            <button
              type="button"
              className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-white/[0.08] bg-white/[0.04] text-finance-muted hover:text-white transition"
              onClick={startVoice}
              aria-label="Voice"
            >
              <Mic className="h-5 w-5" />
            </button>
            <Button type="submit" size="icon" className="h-11 w-11 rounded-2xl shadow-glow-sm" disabled={busy}>
              {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <SendHorizontal className="h-5 w-5" />}
            </Button>
          </div>
          <div className="flex flex-wrap gap-2 px-3 pb-3">
            {[
              'Explain my burn rate vs income',
              'Flag risky subscriptions',
              'Draft a weekly savings ritual',
            ].map((chip) => (
              <button
                key={chip}
                type="button"
                className="rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1 text-[11px] text-finance-muted hover:border-indigo-400/40 hover:text-white transition"
                onClick={() => onChange(chip)}
              >
                {chip}
              </button>
            ))}
          </div>
        </form>
      </div>
    </div>
  )
}
