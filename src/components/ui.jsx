import { ChevronLeft } from 'lucide-react'

export function TopBar({ title, subtitle, onBack, right }) {
  return (
    <header className="sticky top-0 z-30 border-b-2 border-ink bg-paper/90 pt-[env(safe-area-inset-top)] backdrop-blur">
      <div className="mx-auto flex h-14 max-w-3xl items-center gap-1 px-2">
        {onBack && (
          <button onClick={onBack} className="grid h-11 w-11 shrink-0 place-items-center rounded-full active:bg-chip" aria-label="Volver">
            <ChevronLeft size={26} />
          </button>
        )}
        <div className={`min-w-0 flex-1 ${onBack ? '' : 'pl-3'}`}>
          <h1 className="truncate text-xl leading-tight font-bold">{title}</h1>
          {subtitle && <p className="truncate text-xs text-ink-mute">{subtitle}</p>}
        </div>
        {right}
      </div>
    </header>
  )
}

export function IconButton({ children, label, className = '', ...props }) {
  return (
    <button
      aria-label={label}
      title={label}
      className={`grid h-11 w-11 shrink-0 place-items-center rounded-full active:bg-chip disabled:opacity-30 ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

export function Segmented({ options, value, onChange, cols }) {
  return (
    <div className={`grid gap-2 ${cols ?? (options.length > 2 ? 'grid-cols-2' : 'grid-cols-2')}`}>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          onClick={() => onChange(o.id)}
          aria-pressed={value === o.id}
          className={`min-h-12 rounded-2xl border-2 px-3 py-2 text-left text-sm font-semibold transition ${
            value === o.id ? 'border-ink bg-ink text-paper shadow-token-sm' : 'border-ink/15 bg-card text-ink-soft'
          }`}
        >
          {o.label}
          {o.hint && <span className="block text-xs font-normal text-ink-mute">{o.hint}</span>}
        </button>
      ))}
    </div>
  )
}

export function Section({ title, children, right }) {
  return (
    <section className="mt-6">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="font-sans text-xs font-bold tracking-[0.14em] text-ink-mute uppercase">{title}</h2>
        {right}
      </div>
      {children}
    </section>
  )
}

export function PrimaryButton({ children, className = '', ...props }) {
  return (
    <button
      className={`flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-accent text-lg font-bold text-white border-2 border-ink shadow-token active:bg-accent-strong disabled:opacity-40 ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

export function Toggle({ checked, onChange, label, hint }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex min-h-12 w-full items-center gap-3 rounded-2xl border-2 border-ink/15 bg-card px-4 py-2 text-left"
    >
      <span className="flex-1">
        <span className="block font-semibold">{label}</span>
        {hint && <span className="block text-xs text-ink-mute">{hint}</span>}
      </span>
      <span className={`relative h-7 w-12 shrink-0 rounded-full border-2 border-ink transition ${checked ? 'bg-pos' : 'bg-chip-strong'}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full border border-ink/20 bg-card transition-all ${checked ? 'left-5' : 'left-0.5'}`} />
      </span>
    </button>
  )
}

export function BottomBar({ children }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-ink bg-paper/95 pb-[max(.75rem,env(safe-area-inset-bottom))] backdrop-blur">
      <div className="mx-auto flex max-w-3xl gap-2 px-4 pt-3">{children}</div>
    </div>
  )
}
