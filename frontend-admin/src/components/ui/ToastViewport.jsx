import { X } from 'lucide-react'
import { useAdminUi } from '../../store/uiStore'

export default function ToastViewport() {
  const toasts = useAdminUi((s) => s.toasts)
  const dismissToast = useAdminUi((s) => s.dismissToast)
  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-full max-w-sm flex-col gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="pointer-events-auto flex gap-2 rounded-lg border border-white/15 bg-admin-card px-3 py-2 shadow-lg"
        >
          <div className="min-w-0 flex-1">
            {t.title ? <p className="text-sm font-medium">{t.title}</p> : null}
            <p className="text-xs text-admin-muted">{t.message}</p>
          </div>
          <button type="button" className="text-admin-muted hover:text-white" onClick={() => dismissToast(t.id)}>
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  )
}
