import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useUiStore } from '../../store/uiStore'

export default function ToastViewport() {
  const toasts = useUiStore((s) => s.toasts)
  const dismissToast = useUiStore((s) => s.dismissToast)

  return (
    <div className="fixed bottom-24 right-4 z-[80] flex flex-col gap-2 max-w-sm w-full pointer-events-none md:bottom-8 md:right-8">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: 24 }}
            className="pointer-events-auto rounded-2xl glass-strong px-4 py-3 flex gap-3 items-start border border-white/[0.1] shadow-glass"
          >
            <div className="flex-1 min-w-0">
              {t.title ? <p className="text-sm font-semibold text-white">{t.title}</p> : null}
              <p className="text-sm text-finance-muted">{t.message}</p>
            </div>
            <button
              type="button"
              className="text-finance-muted hover:text-white transition-colors"
              onClick={() => dismissToast(t.id)}
              aria-label="Dismiss"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
