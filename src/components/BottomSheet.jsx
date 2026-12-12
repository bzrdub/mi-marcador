import { useEffect } from 'react'
import { X } from 'lucide-react'

export default function BottomSheet({ open, onClose, title, subtitle, children, footer, accent }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose?.()
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [open, onClose])

  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-ink/50 animate-[fade_.15s_ease-out]" onClick={onClose} />
      <div className="relative flex max-h-[92dvh] w-full max-w-md flex-col rounded-t-3xl border-2 border-b-0 border-ink bg-card sm:border-b-2 animate-[up_.2s_ease-out] sm:rounded-3xl">
        <div className="flex items-start gap-3 px-5 pt-4 pb-2">
          {accent && <span className="mt-1.5 h-4 w-4 shrink-0 rounded-full border-2 border-ink" style={{ background: accent }} />}
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-xl font-bold">{title}</h2>
            {subtitle && <p className="truncate text-sm text-ink-mute">{subtitle}</p>}
          </div>
          <button onClick={onClose} className="-mr-2 grid h-11 w-11 place-items-center rounded-full text-ink-mute active:bg-chip" aria-label="Cerrar">
            <X size={22} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 pb-4">{children}</div>
        {footer && <div className="border-t-2 border-ink/10 px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">{footer}</div>}
      </div>
    </div>
  )
}
