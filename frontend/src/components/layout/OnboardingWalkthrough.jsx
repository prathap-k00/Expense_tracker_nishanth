import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Sparkles, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import Button from '../ui/Button'
import { useUiStore } from '../../store/uiStore'

const STEPS = [
  {
    title: 'Welcome to FinanceOS',
    body: 'Your AI-native command center for spending, savings, and clarity — dark glass UI tuned for focus.',
  },
  {
    title: 'Live analytics',
    body: 'Charts adapt to your connected expenses and income. Hover cards for micro-interactions and instant insight.',
  },
  {
    title: 'Copilot chat',
    body: 'WhatsApp-grade messaging meets GPT polish — gradient bubbles, streaming replies, and finance cards inline.',
  },
]

export default function OnboardingWalkthrough() {
  const open = useUiStore((s) => s.onboardingOpen)
  const completeOnboarding = useUiStore((s) => s.completeOnboarding)
  const initUi = useUiStore((s) => s.initUi)
  const [step, setStep] = useState(0)

  useEffect(() => {
    initUi()
  }, [initUi])

  if (!open) return null

  const current = STEPS[step]
  const last = step === STEPS.length - 1

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <button
            type="button"
            className="absolute inset-0 bg-black/70 backdrop-blur-md"
            aria-label="Close onboarding"
            onClick={completeOnboarding}
          />
          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-white/[0.1] bg-finance-card/95 p-6 shadow-glow backdrop-blur-2xl"
          >
            <button
              type="button"
              className="absolute right-4 top-4 text-finance-muted hover:text-white"
              onClick={completeOnboarding}
              aria-label="Skip"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-200">
              <Sparkles className="h-3.5 w-3.5" /> Guided tour
            </div>
            <h2 className="text-xl font-semibold tracking-tight">{current.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-finance-muted">{current.body}</p>
            <div className="mt-6 flex items-center justify-between gap-3">
              <div className="flex gap-1">
                {STEPS.map((s, i) => (
                  <span
                    key={s.title}
                    className={`h-1.5 rounded-full transition-all ${i === step ? 'w-6 bg-indigo-400' : 'w-2 bg-white/15'}`}
                  />
                ))}
              </div>
              <div className="flex gap-2">
                {!last ? (
                  <Button variant="ghost" size="sm" onClick={() => setStep((x) => x + 1)}>
                    Next <ArrowRight className="h-4 w-4" />
                  </Button>
                ) : (
                  <Button size="sm" onClick={completeOnboarding}>
                    Enter FinanceOS
                  </Button>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
