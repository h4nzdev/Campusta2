import { CheckCircle2, Info, X, XCircle } from 'lucide-react'
import { useApp } from '../../context/AppContext'

const ICONS = {
  success: CheckCircle2,
  error: XCircle,
  info: Info,
}

export function ToastRegion() {
  const { toasts, dismissToast } = useApp()
  return (
    <div className="toast-region" role="status" aria-live="polite">
      {toasts.map((toast) => {
        const Icon = ICONS[toast.tone] ?? Info
        return (
          <div key={toast.id} className={`toast ${toast.tone}`}>
            <Icon size={18} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{toast.message}</span>
            <button type="button" onClick={() => dismissToast(toast.id)} aria-label="Dismiss notification">
              <X size={16} />
            </button>
          </div>
        )
      })}
    </div>
  )
}
