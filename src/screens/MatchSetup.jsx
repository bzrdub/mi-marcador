import { useState } from 'react'
import { Plus, Trash2, Play, Users, User } from 'lucide-react'
import { useStore } from '../store/AppStore'
import { navigate } from '../lib/router'
import { GameIcon } from '../lib/icons'
import { firstFreeColor, nextColor, contrastText } from '../lib/colors'
import { WIN_TYPES } from '../data/presets'
import { needsTarget } from '../lib/scoring'
import { createMatch } from '../lib/matchOps'
import { uid } from '../lib/id'
import { TopBar, Segmented, Section, PrimaryButton, Toggle, BottomBar } from '../components/ui'

const MIN = 2
const MAX = 12

function initialPlayers(last) {
  if (last?.length >= MIN) return last.slice(0, MAX).map((p) => ({ id: uid(), name: p.name, color: p.color }))
  return [
    { id: uid(), name: 'Jugador 1', color: '#d63c27' },
    { id: uid(), name: 'Jugador 2', color: '#2f5bd3' },
  ]
}

export default function MatchSetup({ gameId }) {
  const { getGame, state, addMatch } = useStore()
  const game = getGame(gameId)

  const [teams, setTeams] = useState(false)
  const [players, setPlayers] = useState(() => initialPlayers(state.lastPlayers))
  const [savedPlayers, setSavedPlayers] = useState(null)
  const [winType, setWinType] = useState(game?.win.type ?? 'highest')
  const [target, setTarget] = useState(game?.win.target ?? 100)
  const [roundLimit, setRoundLimit] = useState(game?.rounds?.count ?? 0)
  const [upperBonus, setUpperBonus] = useState(!!game?.dice?.upperBonus)

  if (!game) {
    return (
      <div>
        <TopBar title="Juego no encontrado" onBack={() => navigate('home')} />
        <p className="p-6 text-ink-mute">Este juego ya no existe.</p>
      </div>
    )
  }

  const noun = teams ? 'equipo' : 'jugador'
  const fixedNames = game.rounds?.names?.length ?? 0

  const setCount = (n) => {
    n = Math.max(MIN, Math.min(MAX, n))
    setPlayers((ps) => {
      if (n < ps.length) return ps.slice(0, n)
      const out = [...ps]
      while (out.length < n) {
        const used = out.map((p) => p.color)
        out.push({ id: uid(), name: `${teams ? 'Equipo' : 'Jugador'} ${out.length + 1}`, color: firstFreeColor(used) })
      }
      return out
    })
  }

  const toggleTeams = (on) => {
    setTeams(on)
    if (on) {
      setSavedPlayers(players)
      setPlayers([
        { id: uid(), name: 'Nosotros', color: '#2f5bd3' },
        { id: uid(), name: 'Ellos', color: '#d63c27' },
      ])
    } else {
      setPlayers(savedPlayers ?? initialPlayers(state.lastPlayers))
    }
  }

  const update = (id, patch) => setPlayers((ps) => ps.map((p) => (p.id === id ? { ...p, ...patch } : p)))

  const targetError = needsTarget(winType) && !(target > 0)

  const start = () => {
    if (targetError) return
    const finalPlayers = players.map((p, i) => ({ ...p, name: p.name.trim() || `${teams ? 'Equipo' : 'Jugador'} ${i + 1}` }))
    const settings = {
      winType,
      target: needsTarget(winType) ? target : null,
      roundLimit: game.mode === 'rounds' && !fixedNames && roundLimit > 0 ? roundLimit : null,
      upperBonus: game.mode === 'dice' && upperBonus ? game.dice?.upperBonus ?? { threshold: 63, bonus: 35 } : null,
      teams,
    }
    const match = createMatch(game, finalPlayers, settings)
    addMatch(match)
    navigate(`match/${match.id}`, { replace: true })
  }

  return (
    <div className="mx-auto min-h-dvh max-w-3xl pb-32">
      <TopBar title="Nueva partida" subtitle={game.name} onBack={() => history.back()} />
      <div className="px-4">
        <div className="mt-4 flex items-center gap-3 rounded-3xl border-2 border-ink bg-card p-4 shadow-token">
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border-2 border-ink" style={{ background: game.color, color: contrastText(game.color) }}>
            <GameIcon name={game.icon} size={30} />
          </span>
          <div className="min-w-0">
            <h2 className="text-2xl font-black">{game.name}</h2>
            {game.description && <p className="text-sm text-ink-mute">{game.description}</p>}
          </div>
        </div>

        {game.teams && (
          <Section title="Modalidad">
            <Segmented
              options={[
                { id: 'solo', label: <span className="flex items-center gap-2"><User size={18} /> Individual</span> },
                { id: 'teams', label: <span className="flex items-center gap-2"><Users size={18} /> Por equipos</span> },
              ]}
              value={teams ? 'teams' : 'solo'}
              onChange={(v) => toggleTeams(v === 'teams')}
            />
          </Section>
        )}

        <Section
          title={teams ? 'Equipos' : 'Jugadores'}
          right={
            <div className="flex items-center gap-1 rounded-full border-2 border-ink bg-card p-0.5">
              <button onClick={() => setCount(players.length - 1)} disabled={players.length <= MIN} className="h-11 w-11 rounded-full text-xl font-bold active:bg-chip disabled:opacity-30" aria-label={`Quitar ${noun}`}>−</button>
              <span className="w-8 text-center text-lg font-bold tabular-nums" aria-label={`Cantidad de ${noun}es`}>{players.length}</span>
              <button onClick={() => setCount(players.length + 1)} disabled={players.length >= MAX} className="h-11 w-11 rounded-full text-xl font-bold active:bg-chip disabled:opacity-30" aria-label={`Agregar ${noun}`}>+</button>
            </div>
          }
        >
          <div className="space-y-2">
            {players.map((p, i) => (
              <div key={p.id} className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => update(p.id, { color: nextColor(p.color, players.map((x) => x.color)) })}
                  className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border-2 border-ink text-lg font-bold tabular-nums shadow-token-sm"
                  style={{ background: p.color, color: contrastText(p.color) }}
                  aria-label={`Cambiar color de ${p.name || noun + ' ' + (i + 1)}`}
                >
                  {i + 1}
                </button>
                <input
                  value={p.name}
                  onChange={(e) => update(p.id, { name: e.target.value })}
                  onFocus={(e) => e.target.select()}
                  maxLength={20}
                  aria-label={`Nombre ${noun} ${i + 1}`}
                  className="h-12 min-w-0 flex-1 rounded-2xl border-2 border-ink/20 bg-card px-4 text-lg outline-none focus:border-ink"
                />
                <button
                  type="button"
                  onClick={() => setPlayers((ps) => ps.filter((x) => x.id !== p.id))}
                  disabled={players.length <= MIN}
                  className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-ink-mute active:bg-chip disabled:opacity-20"
                  aria-label={`Eliminar ${p.name}`}
                >
                  <Trash2 size={20} />
                </button>
              </div>
            ))}
          </div>
          {players.length < MAX && (
            <button onClick={() => setCount(players.length + 1)} className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-line font-semibold text-ink-soft active:bg-chip">
              <Plus size={20} /> Agregar {noun}
            </button>
          )}
          <p className="mt-2 text-xs text-ink-mute">Toca el número para cambiar el color.</p>
        </Section>

        {game.mode !== 'dice' && (
          <Section title="Condición de victoria">
            <Segmented options={WIN_TYPES.map((w) => ({ id: w.id, label: w.label }))} value={winType} onChange={setWinType} />
            {needsTarget(winType) && (
              <div className="mt-3">
                <div className="flex flex-wrap items-center gap-2">
                  {(game.targetOptions ?? []).map((t) => (
                    <button
                      key={t}
                      onClick={() => setTarget(t)}
                      aria-pressed={target === t}
                      className={`h-12 rounded-2xl border-2 px-4 text-lg font-bold tabular-nums ${target === t ? 'border-ink bg-ink text-paper' : 'border-ink/20 bg-card text-ink-soft'}`}
                    >
                      {t}
                    </button>
                  ))}
                  <input
                    type="number"
                    inputMode="numeric"
                    min={1}
                    value={target ?? ''}
                    onChange={(e) => setTarget(e.target.value === '' ? null : parseInt(e.target.value, 10))}
                    aria-label="Meta de puntos"
                    className={`h-12 w-28 rounded-2xl border-2 bg-card px-4 text-lg font-bold outline-none focus:border-ink ${targetError ? 'border-neg' : 'border-ink/20'}`}
                  />
                  <span className="text-ink-mute">pts</span>
                </div>
                {targetError && <p className="mt-1 text-sm text-neg">Indica la meta de puntos.</p>}
              </div>
            )}
          </Section>
        )}

        {game.mode === 'rounds' && !fixedNames && (
          <Section title="Fin de partida por rondas">
            <Toggle label="Jugar un número fijo de rondas" hint="Además de la condición de victoria" checked={roundLimit > 0} onChange={(on) => setRoundLimit(on ? 5 : 0)} />
            {roundLimit > 0 && (
              <div className="mt-2 flex items-center gap-3 rounded-2xl bg-card p-2">
                <button onClick={() => setRoundLimit(Math.max(1, roundLimit - 1))} className="h-11 w-11 rounded-xl bg-chip text-xl font-bold" aria-label="Menos rondas">−</button>
                <span className="flex-1 text-center text-xl font-bold tabular-nums">{roundLimit} rondas</span>
                <button onClick={() => setRoundLimit(Math.min(50, roundLimit + 1))} className="h-11 w-11 rounded-xl bg-chip text-xl font-bold" aria-label="Más rondas">+</button>
              </div>
            )}
          </Section>
        )}

        {fixedNames > 0 && (
          <Section title={`${fixedNames} rondas`}>
            <ol className="grid grid-cols-1 gap-1 text-sm text-ink-soft sm:grid-cols-2">
              {game.rounds.names.map((n, i) => (
                <li key={i} className="rounded-xl bg-card px-3 py-2">
                  <b className="mr-2 text-ink-mute">{i + 1}.</b>
                  {n}
                </li>
              ))}
            </ol>
          </Section>
        )}

        {game.mode === 'dice' && (
          <Section title="Bonus">
            <Toggle label="Bonus sección superior" hint="+35 si Unos a Seises suman 63 o más" checked={upperBonus} onChange={setUpperBonus} />
          </Section>
        )}
      </div>

      <BottomBar>
        <PrimaryButton onClick={start} disabled={targetError}>
          <Play size={22} fill="currentColor" /> Empezar partida
        </PrimaryButton>
      </BottomBar>
    </div>
  )
}
