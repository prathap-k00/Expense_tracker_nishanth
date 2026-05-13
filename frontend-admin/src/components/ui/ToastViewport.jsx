import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useAdminUi } from '../../store/uiStore'

export default function ToastViewport() {
  const toasts = useAdminUi((s) => s.toasts)
  const dismissToast = useAdminUi((s) => s.dismissToast)
  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="pointer-events-auto rounded-xl glass-strong px-4 py-3 flex gap-2 border border-white/[0.1]"
          >
            <div className="flex-1 min-w-0">
              {t.title ? <p className="text-sm font-semibold">{t.title}</p> : null}
              <p className="text-xs text-admin-muted">{t.message}</p>
            </div>
            <button type="button" className="text-admin-muted hover:text-white" onClick={() => dismissToast(t.id)}>
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
