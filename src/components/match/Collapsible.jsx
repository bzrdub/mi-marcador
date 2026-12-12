import { useState } from 'react'
import { ChevronDown } from 'lucide-react'

export default function Collapsible({ title, children, defaultOpen = false, count }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="mt-4">
      <button onClick={() => setOpen(!open)} aria-expanded={open} className="flex h-12 w-full items-center gap-2 rounded-2xl border-2 border-ink/15 bg-card px-4 font-semibold active:bg-chip">
        <span className="flex-1 text-left">{title}</span>
        {count != null && <span className="rounded-full bg-chip px-2 text-sm text-ink-mute">{count}</span>}
        <ChevronDown size={20} className={`transition ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && <div className="mt-2">{children}</div>}
    </div>
  )
}
