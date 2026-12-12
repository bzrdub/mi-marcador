import { useState } from 'react'
import { Plus, X, Check } from 'lucide-react'
import { useStore } from '../store/AppStore'
import { navigate } from '../lib/router'
import { GAME_ICONS, GameIcon } from '../lib/icons'
import { PALETTE, contrastText } from '../lib/colors'
import { WIN_TYPES } from '../data/presets'
import { needsTarget } from '../lib/scoring'
import { fmtSigned } from '../lib/format'
import { TopBar, Segmented, Section, PrimaryButton, Toggle, BottomBar } from '../components/ui'

const SUGGESTED = [1, 2, 5, 10, 25, 50, -1, -5, -10]

function blankGame() {
  return {
    name: '',
    icon: 'Gamepad2',
    color: '#2f5bd3',
    description: '',
    mode: 'rounds',
    win: { type: 'highest', target: 100 },
    rounds: null,
    quickButtons: [1, 5, 10],
    quickSets: null,
    winnerAction: null,
    teams: false,
  }
}

function QuickButtonsEditor({ buttons, onChange }) {
  const [text, setText] = useState('')
  const add = (n) => {
    if (!Number.isFinite(n) || n === 0 || buttons.includes(n) || buttons.length >= 12) return
    onChange([...buttons, n])
  }
  const submit = () => {
    const n = parseInt(text.replace(/\s/g, ''), 10)
    add(n)
    setText('')
  }
  return (
    <div>
      <div className="flex min-h-12 flex-wrap gap-2">
        {buttons.length === 0 && <p className="py-3 text-sm text-ink-mute">Sin botones rápidos (solo teclado).</p>}
        {buttons.map((b) => (
          <span key={b} className={`flex h-11 items-center gap-1 rounded-xl pr-1 pl-3 text-lg font-bold ${b < 0 ? 'bg-neg-soft text-neg' : 'bg-pos-soft text-pos-strong'}`}>
            {fmtSigned(b)}
            <button type="button" onClick={() => onChange(buttons.filter((x) => x !== b))} className="grid h-9 w-9 place-items-center rounded-lg active:bg-black/10" aria-label={`Quitar ${fmtSigned(b)}`}>
              <X size={16} />
            </button>
          </span>
        ))}
      </div>
      <div className="mt-3 flex gap-2">
        <input
          inputMode="numeric"
          value={text}
          onChange={(e) => setText(e.target.value.replace(/[^\d+-]/g, ''))}
          onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), submit())}
          placeholder="Ej: 25 o -5"
          className="h-12 min-w-0 flex-1 rounded-2xl border-2 border-ink/20 bg-card px-4 outline-none focus:border-ink"
          aria-label="Nuevo botón rápido"
        />
        <button type="button" onClick={submit} className="flex h-12 items-center gap-1 rounded-2xl bg-chip px-4 font-semibold active:bg-chip-strong">
          <Plus size={18} /> Agregar
        </button>
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        {SUGGESTED.filter((s) => !buttons.includes(s)).map((s) => (
          <button key={s} type="button" onClick={() => add(s)} className="h-11 rounded-xl border border-dashed border-line px-3 text-sm text-ink-mute active:bg-chip">
            {fmtSigned(s)}
          </button>
        ))}
      </div>
    </div>
  )
}

export default function GameEditor({ editId, duplicateId }) {
  const { getGame, saveGame } = useStore()
  const source = editId ? getGame(editId) : duplicateId ? getGame(duplicateId) : null

  const [g, setG] = useState(() => {
    if (!source) return blankGame()
    const copy = structuredClone(source)
    if (duplicateId) {
      delete copy.id
      copy.name = `${source.name} (casero)`
    }
    return copy
  })
  const [touched, setTouched] = useState(false)

  const set = (patch) => setG((x) => ({ ...x, ...patch }))
  const setWin = (patch) => setG((x) => ({ ...x, win: { ...x.win, ...patch } }))

  if ((editId || duplicateId) && !source) {
    return (
      <div>
        <TopBar title="Juego no encontrado" onBack={() => navigate('home')} />
        <p className="p-6 text-ink-mute">Este juego ya no existe.</p>
      </div>
    )
  }

  const fixedRounds = g.rounds?.count ?? g.rounds?.names?.length ?? 0
  const hasNames = !!g.rounds?.names?.length
  const setRoundCount = (n) => {
    const count = Math.max(1, Math.min(50, n || 1))
    set({
      rounds: hasNames
        ? { count, names: Array.from({ length: count }, (_, i) => g.rounds.names[i] ?? `Ronda ${i + 1}`) }
        : { count },
    })
  }

  const nameError = !g.name.trim()
  const targetError = needsTarget(g.win.type) && !(g.win.target > 0)
  const valid = !nameError && !targetError

  const save = () => {
    setTouched(true)
    if (!valid) return
    const clean = { ...g, name: g.name.trim() }
    if (clean.mode !== 'rounds') clean.rounds = null
    if (!needsTarget(clean.win.type) && clean.mode !== 'counter') clean.win = { ...clean.win, target: clean.win.target ?? null }
    const id = saveGame(clean)
    navigate(`setup/${id}`, { replace: true })
  }

  const modeOptions = [
    { id: 'rounds', label: 'Por rondas', hint: 'Tabla ronda a ronda' },
    { id: 'counter', label: 'Contador libre', hint: 'Sumar/restar al instante' },
  ]
  if (g.dice) modeOptions.push({ id: 'dice', label: 'Tabla de dados', hint: 'Categorías tipo Generala' })

  return (
    <div className="mx-auto min-h-dvh max-w-3xl pb-32">
      <TopBar
        title={editId ? 'Editar juego' : duplicateId ? 'Duplicar y editar' : 'Crear juego'}
        subtitle={duplicateId ? `Basado en ${source.name}` : undefined}
        onBack={() => history.back()}
      />
      <div className="px-4">
        {/* Vista previa + nombre */}
        <div className="mt-4 flex items-center gap-3">
          <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl border-2 border-ink shadow-token-sm" style={{ background: g.color, color: contrastText(g.color) }}>
            <GameIcon name={g.icon} size={34} />
          </span>
          <div className="min-w-0 flex-1">
            <input
              value={g.name}
              onChange={(e) => set({ name: e.target.value })}
              placeholder="Nombre del juego"
              aria-label="Nombre del juego"
              maxLength={40}
              className={`h-14 w-full rounded-2xl border-2 bg-card px-4 text-lg font-bold outline-none focus:border-ink ${
                touched && nameError ? 'border-neg' : 'border-ink/20'
              }`}
            />
            {touched && nameError && <p className="mt-1 text-sm text-neg">Ponle un nombre al juego.</p>}
          </div>
        </div>
        <input
          value={g.description ?? ''}
          onChange={(e) => set({ description: e.target.value })}
          placeholder="Descripción o reglas caseras (opcional)"
          aria-label="Descripción"
          maxLength={140}
          className="mt-3 h-12 w-full rounded-2xl border-2 border-ink/20 bg-card px-4 outline-none focus:border-ink"
        />

        <Section title="Icono">
          <div className="grid grid-cols-7 gap-2 sm:grid-cols-13">
            {Object.keys(GAME_ICONS).map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => set({ icon: name })}
                aria-label={`Icono ${name}`}
                aria-pressed={g.icon === name}
                className={`grid aspect-square min-h-11 place-items-center rounded-xl border-2 ${g.icon === name ? 'border-ink bg-ink text-paper' : 'border-ink/10 bg-card text-ink-soft'}`}
              >
                <GameIcon name={name} size={22} />
              </button>
            ))}
          </div>
        </Section>

        <Section title="Color">
          <div className="grid grid-cols-6 gap-2 sm:grid-cols-12">
            {PALETTE.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => set({ color: c })}
                aria-label={`Color ${c}`}
                aria-pressed={g.color === c}
                className={`grid aspect-square min-h-11 place-items-center rounded-xl border-2 ${g.color === c ? 'border-ink shadow-token-sm' : 'border-ink/15'}`}
                style={{ background: c }}
              >
                {g.color === c && <Check size={22} style={{ color: contrastText(c) }} strokeWidth={3} />}
              </button>
            ))}
          </div>
        </Section>

        <Section title="Condición de victoria">
          <Segmented options={WIN_TYPES.map((w) => ({ id: w.id, label: w.label }))} value={g.win.type} onChange={(type) => setWin({ type })} />
          {needsTarget(g.win.type) && (
            <label className="mt-3 flex items-center gap-3">
              <span className="font-semibold">Meta (X)</span>
              <input
                type="number"
                inputMode="numeric"
                min={1}
                value={g.win.target ?? ''}
                onChange={(e) => setWin({ target: e.target.value === '' ? null : Math.max(0, parseInt(e.target.value, 10)) })}
                className={`h-12 w-32 rounded-2xl border-2 bg-card px-4 text-lg font-bold outline-none focus:border-ink ${touched && targetError ? 'border-neg' : 'border-ink/20'}`}
                aria-label="Meta de puntos"
              />
              <span className="text-ink-mute">puntos</span>
            </label>
          )}
          {touched && targetError && <p className="mt-1 text-sm text-neg">Indica cuántos puntos es la meta.</p>}
        </Section>

        <Section title="Modo de registro">
          <Segmented options={modeOptions} value={g.mode} onChange={(mode) => set({ mode })} cols={modeOptions.length === 3 ? 'grid-cols-3' : 'grid-cols-2'} />
        </Section>

        {g.mode === 'rounds' && (
          <Section title="Rondas">
            <div className="space-y-2">
              <Toggle
                label="Número fijo de rondas"
                hint="La partida termina al completarlas"
                checked={fixedRounds > 0}
                onChange={(on) => set({ rounds: on ? { count: 5 } : null })}
              />
              {fixedRounds > 0 && (
                <>
                  <div className="flex items-center gap-3 rounded-2xl bg-card p-2">
                    <button type="button" onClick={() => setRoundCount(fixedRounds - 1)} className="h-11 w-11 rounded-xl bg-chip text-xl font-bold" aria-label="Menos rondas">−</button>
                    <span className="flex-1 text-center text-xl font-bold tabular-nums">{fixedRounds} rondas</span>
                    <button type="button" onClick={() => setRoundCount(fixedRounds + 1)} className="h-11 w-11 rounded-xl bg-chip text-xl font-bold" aria-label="Más rondas">+</button>
                  </div>
                  <Toggle
                    label="Nombrar cada ronda"
                    hint="Ej: contratos del Carioca"
                    checked={hasNames}
                    onChange={(on) =>
                      set({ rounds: on ? { count: fixedRounds, names: Array.from({ length: fixedRounds }, (_, i) => `Ronda ${i + 1}`) } : { count: fixedRounds } })
                    }
                  />
                  {hasNames && (
                    <div className="space-y-2">
                      {g.rounds.names.map((n, i) => (
                        <label key={i} className="flex items-center gap-2">
                          <span className="w-8 text-right font-bold text-ink-mute tabular-nums">{i + 1}</span>
                          <input
                            value={n}
                            onChange={(e) => {
                              const names = [...g.rounds.names]
                              names[i] = e.target.value
                              set({ rounds: { ...g.rounds, names } })
                            }}
                            aria-label={`Nombre ronda ${i + 1}`}
                            className="h-12 min-w-0 flex-1 rounded-2xl border-2 border-ink/20 bg-card px-4 outline-none focus:border-ink"
                          />
                        </label>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </Section>
        )}

        {g.mode !== 'dice' && (
          <>
            <Section title="Botones rápidos">
              <Toggle
                label="Dos juegos de botones alternables"
                hint="Ej: Lado Claro / Lado Oscuro de UNO Flip"
                checked={!!g.quickSets}
                onChange={(on) =>
                  set({
                    quickSets: on
                      ? [
                          { label: 'Juego A', theme: 'light', buttons: g.quickButtons },
                          { label: 'Juego B', theme: 'dark', buttons: g.quickButtons },
                        ]
                      : null,
                  })
                }
              />
              <div className="mt-3">
                {g.quickSets ? (
                  <div className="space-y-4">
                    {g.quickSets.map((qs, i) => (
                      <div key={i} className="rounded-2xl border border-line p-3">
                        <input
                          value={qs.label}
                          onChange={(e) => set({ quickSets: g.quickSets.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)) })}
                          aria-label={`Nombre del juego de botones ${i + 1}`}
                          className="mb-3 h-11 w-full rounded-xl border-2 border-ink/20 bg-card px-3 font-semibold outline-none focus:border-ink"
                        />
                        <QuickButtonsEditor buttons={qs.buttons} onChange={(buttons) => set({ quickSets: g.quickSets.map((x, j) => (j === i ? { ...x, buttons } : x)) })} />
                      </div>
                    ))}
                  </div>
                ) : (
                  <QuickButtonsEditor buttons={g.quickButtons} onChange={(quickButtons) => set({ quickButtons })} />
                )}
              </div>
            </Section>

            {g.mode === 'rounds' && (
              <Section title="Botón de ganador de ronda">
                <Segmented
                  cols="grid-cols-1"
                  options={[
                    { id: 'none', label: 'Sin botón especial' },
                    { id: 'zero', label: 'Ganador = 0 pts', hint: 'Ej: "Bajó" en Carioca, ganador en UNO' },
                    { id: 'sumOthers', label: 'Ganador recibe la suma de los demás', hint: 'Ej: Rummikub' },
                  ]}
                  value={g.winnerAction?.type ?? 'none'}
                  onChange={(type) =>
                    set({
                      winnerAction:
                        type === 'none' ? null : { type, label: type === 'zero' ? 'Ganador de ronda (0 pts)' : 'Ganó la ronda (recibe la suma)' },
                    })
                  }
                />
                {g.winnerAction && (
                  <input
                    value={g.winnerAction.label}
                    onChange={(e) => set({ winnerAction: { ...g.winnerAction, label: e.target.value } })}
                    aria-label="Texto del botón de ganador"
                    className="mt-2 h-12 w-full rounded-2xl border-2 border-ink/20 bg-card px-4 outline-none focus:border-ink"
                  />
                )}
              </Section>
            )}

            <Section title="Equipos">
              <Toggle label="Permitir jugar por equipos" hint="Al empezar podrás elegir individual o por equipos" checked={!!g.teams} onChange={(teams) => set({ teams })} />
            </Section>
          </>
        )}

        {g.mode === 'dice' && g.dice && (
          <Section title="Tabla de categorías">
            <p className="text-sm text-ink-mute">{g.dice.categories.map((c) => c.label).join(' · ')}</p>
            <div className="mt-3">
              <Toggle
                label="Bonus sección superior"
                hint="+35 si Unos a Seises suman 63 o más"
                checked={!!g.dice.upperBonus}
                onChange={(on) => set({ dice: { ...g.dice, upperBonus: on ? { threshold: 63, bonus: 35 } : null } })}
              />
            </div>
          </Section>
        )}
      </div>

      <BottomBar>
        <PrimaryButton onClick={save}>
          <Check size={22} /> Guardar juego
        </PrimaryButton>
      </BottomBar>
    </div>
  )
}
