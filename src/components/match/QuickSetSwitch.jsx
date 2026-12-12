import { Sun, Moon } from 'lucide-react'
import { setQuickSet } from '../../lib/matchOps'

// Interruptor tipo UNO Flip: alterna el juego de botones rápidos activo.
export default function QuickSetSwitch({ match, update }) {
  const sets = match.template.quickSets
  if (!sets?.length) return null
  const idx = match.ui?.quickSet ?? 0
  return (
    <div className="grid grid-cols-2 gap-1 rounded-2xl bg-card p-1" role="tablist" aria-label="Juego de botones">
      {sets.map((s, i) => {
        const on = i === idx
        const dark = s.theme === 'dark'
        return (
          <button
            key={i}
            role="tab"
            aria-selected={on}
            onClick={() => update((m) => setQuickSet(m, i))}
            className={`flex h-12 items-center justify-center gap-2 rounded-xl font-bold transition ${
              on ? (dark ? 'bg-ink text-paper shadow-token-sm' : 'bg-gold text-ink shadow-token-sm') : 'text-ink-mute'
            }`}
          >
            {dark ? <Moon size={18} /> : <Sun size={18} />} {s.label}
          </button>
        )
      })}
    </div>
  )
}

export function activeQuickButtons(match) {
  const sets = match.template.quickSets
  if (sets?.length) return sets[match.ui?.quickSet ?? 0]?.buttons ?? []
  return match.template.quickButtons ?? []
}
