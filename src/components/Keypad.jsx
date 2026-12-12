import { Delete } from 'lucide-react'

// Teclado numérico grande. value es un string ('', '-', '12', '-5').
export default function Keypad({ value, onChange, allowNegative = true, compact = false }) {
  const press = (k) => {
    if (k === 'del') return onChange(value.slice(0, -1))
    if (k === 'neg') return onChange(value.startsWith('-') ? value.slice(1) : '-' + value)
    const digits = value.replace('-', '')
    if (digits.length >= 5) return
    const next = (value.startsWith('-') ? '-' : '') + (digits === '0' ? k : digits + k)
    onChange(next)
  }
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', allowNegative ? 'neg' : '', '0', 'del']
  return (
    <div className="grid grid-cols-3 gap-2">
      {keys.map((k, i) =>
        k === '' ? (
          <span key={i} />
        ) : (
          <button
            key={i}
            type="button"
            onClick={() => press(k)}
            className={`${compact ? 'h-12' : 'h-14'} rounded-2xl border-2 border-ink/80 bg-card text-2xl font-semibold tabular-nums shadow-token-sm active:bg-chip active:shadow-none`}
            aria-label={k === 'del' ? 'Borrar' : k === 'neg' ? 'Cambiar signo' : k}
          >
            {k === 'del' ? <Delete className="mx-auto" /> : k === 'neg' ? '±' : k}
          </button>
        ),
      )}
    </div>
  )
}

export const parseKeypad = (v) => (v === '' || v === '-' ? null : parseInt(v, 10))
