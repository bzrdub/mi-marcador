import { useMemo, useState } from 'react'
import { Search, Plus, History as HistoryIcon, Play, EllipsisVertical, Copy, Pencil, Trash2, X, Crown } from 'lucide-react'
import { useStore } from '../store/AppStore'
import { useConfirm } from '../components/Confirm'
import { navigate } from '../lib/router'
import { GameIcon } from '../lib/icons'
import { CATEGORIES, WIN_TYPES } from '../data/presets'
import { contrastText } from '../lib/colors'
import { leaders, roundActions, roundLimit, totals } from '../lib/scoring'
import { fmtDate } from '../lib/format'
import BottomSheet from '../components/BottomSheet'
import { IconButton } from '../components/ui'

const MODE_LABEL = { rounds: 'Por rondas', counter: 'Contador libre', dice: 'Tabla de dados' }

function winLabel(g) {
  const w = WIN_TYPES.find((x) => x.id === g.win.type)
  return w ? w.short.replace('X', g.win.target ?? 'X') : ''
}

function ContinueCard({ match, onDiscard }) {
  const tot = totals(match)
  const lead = leaders(match, tot)
  const rounds = roundActions(match).length
  const lim = roundLimit(match)
  return (
    <div className="relative overflow-hidden rounded-3xl border border-ink border-2 bg-card shadow-token p-4">
      <button
        onClick={onDiscard}
        className="absolute top-2 right-2 grid h-11 w-11 place-items-center rounded-full text-ink-soft active:bg-chip"
        aria-label="Descartar partida"
      >
        <X size={20} />
      </button>
      <p className="text-xs font-semibold tracking-wide text-accent uppercase">Partida en curso</p>
      <div className="mt-1 flex items-center gap-2 pr-10">
        <GameIcon name={match.template.icon} size={20} style={{ color: match.template.color }} />
        <h2 className="truncate text-xl font-bold">{match.template.name}</h2>
      </div>
      <p className="text-sm text-ink-soft">
        {match.template.mode === 'rounds' && `Ronda ${rounds + 1}${lim ? ` de ${lim}` : ''} · `}
        {match.players.length} jugadores · {fmtDate(match.updatedAt)}
      </p>
      <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto">
        {match.players.map((p) => (
          <span key={p.id} className="flex shrink-0 items-center gap-1.5 rounded-full bg-chip py-1 pr-3 pl-1.5 text-sm">
            <span className="h-3 w-3 rounded-full" style={{ background: p.color }} />
            {lead.includes(p.id) && <Crown size={14} className="text-gold" />}
            <span className="max-w-24 truncate">{p.name}</span>
            <b className="tabular">{tot[p.id]}</b>
          </span>
        ))}
      </div>
      <button
        onClick={() => navigate(`match/${match.id}`)}
        className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-accent font-bold text-white border-2 border-ink shadow-token-sm"
      >
        <Play size={20} fill="currentColor" /> Continuar partida
      </button>
    </div>
  )
}

export default function Home() {
  const { games, state, deleteMatch, deleteGame } = useStore()
  const confirm = useConfirm()
  const [query, setQuery] = useState('')
  const [cat, setCat] = useState('all')
  const [menuGame, setMenuGame] = useState(null)

  const active = useMemo(
    () => state.matches.filter((m) => m.status === 'active').sort((a, b) => b.updatedAt - a.updatedAt),
    [state.matches],
  )
  const finishedCount = state.matches.length - active.length

  const filtered = games.filter((g) => {
    if (cat !== 'all' && g.category !== cat) return false
    const q = query.trim().toLowerCase()
    return !q || g.name.toLowerCase().includes(q) || g.description?.toLowerCase().includes(q)
  })

  const discard = async (m) => {
    const ok = await confirm({
      title: '¿Descartar partida?',
      message: `Se borrará la partida de ${m.template.name} en curso. No se puede deshacer.`,
      confirmLabel: 'Descartar',
      danger: true,
    })
    if (ok) deleteMatch(m.id)
  }

  const removeGame = async (g) => {
    setMenuGame(null)
    const ok = await confirm({ title: `¿Eliminar "${g.name}"?`, message: 'Las partidas ya jugadas se conservan.', confirmLabel: 'Eliminar', danger: true })
    if (ok) deleteGame(g.id)
  }

  return (
    <div className="mx-auto min-h-dvh max-w-3xl px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-28">
      <header className="flex items-center justify-between py-2">
        <div>
          <h1 className="text-3xl font-black tracking-tight">Mi <span className="text-accent italic">Marcador</span></h1>
          <p className="text-sm text-ink-mute">Elige un juego y a jugar</p>
        </div>
        <button
          onClick={() => navigate('history')}
          className="relative grid h-11 w-11 place-items-center rounded-full border-2 border-ink bg-card shadow-token-sm active:bg-chip"
          aria-label="Historial de partidas"
        >
          <HistoryIcon size={22} />
          {finishedCount > 0 && (
            <span className="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-accent text-white px-1 text-[11px] font-bold">
              {finishedCount}
            </span>
          )}
        </button>
      </header>

      {active.length > 0 && (
        <div className="mt-3 space-y-2">
          <ContinueCard match={active[0]} onDiscard={() => discard(active[0])} />
          {active.slice(1).map((m) => (
            <div key={m.id} className="flex items-center gap-2 rounded-2xl border-2 border-ink/15 bg-card p-2 pl-3">
              <GameIcon name={m.template.icon} size={18} style={{ color: m.template.color }} />
              <button onClick={() => navigate(`match/${m.id}`)} className="min-h-11 min-w-0 flex-1 text-left">
                <span className="block truncate font-semibold">{m.template.name}</span>
                <span className="block text-xs text-ink-mute">
                  {m.players.map((p) => p.name).join(', ')} · {fmtDate(m.updatedAt)}
                </span>
              </button>
              <IconButton label="Descartar partida" onClick={() => discard(m)}>
                <X size={18} />
              </IconButton>
            </div>
          ))}
        </div>
      )}

      <button
        onClick={() => navigate('new')}
        className="mt-4 flex h-14 w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-ink bg-gold-soft text-lg font-bold text-ink active:bg-gold"
      >
        <Plus size={22} /> Crear juego personalizado
      </button>

      <div className="mt-4 flex h-12 items-center gap-2 rounded-2xl border-2 border-ink/15 bg-card px-4 focus-within:border-ink">
        <Search size={20} className="text-ink-mute" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar juego…"
          className="h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-ink-mute"
          aria-label="Buscar juego"
        />
        {query && (
          <button onClick={() => setQuery('')} aria-label="Limpiar búsqueda" className="text-ink-mute">
            <X size={18} />
          </button>
        )}
      </div>

      <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            onClick={() => setCat(c.id)}
            aria-pressed={cat === c.id}
            className={`h-11 shrink-0 rounded-full border-2 px-4 text-sm font-bold ${
              cat === c.id ? 'border-ink bg-ink text-paper' : 'border-ink/15 bg-card text-ink-soft'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {filtered.map((g) => (
          <div key={g.id} className="flex items-stretch rounded-2xl border-2 border-ink bg-card shadow-token-sm">
            <button onClick={() => navigate(`setup/${g.id}`)} className="flex min-w-0 flex-1 items-center gap-3 p-3 text-left active:bg-chip">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border-2 border-ink" style={{ background: g.color, color: contrastText(g.color) }}>
                <GameIcon name={g.icon} size={26} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-display text-lg leading-tight font-bold">{g.name}</span>
                <span className="block truncate text-xs text-ink-mute">
                  {MODE_LABEL[g.mode]} · {winLabel(g)}
                  {g.rounds?.names?.length ? ` · ${g.rounds.names.length} rondas` : ''}
                </span>
              </span>
            </button>
            <button
              onClick={() => setMenuGame(g)}
              className="grid w-12 shrink-0 place-items-center rounded-r-2xl text-ink-mute active:bg-chip"
              aria-label={`Opciones de ${g.name}`}
            >
              <EllipsisVertical size={20} />
            </button>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="col-span-full rounded-2xl border border-dashed border-line p-6 text-center text-ink-mute">
            {cat === 'custom' && !query ? 'Aún no creas juegos personalizados.' : 'No hay juegos que coincidan.'}
          </div>
        )}
      </div>

      <BottomSheet open={!!menuGame} onClose={() => setMenuGame(null)} title={menuGame?.name} subtitle={menuGame?.description} accent={menuGame?.color}>
        {menuGame && (
          <div className="space-y-2 pb-2">
            <MenuItem icon={Play} onClick={() => navigate(`setup/${menuGame.id}`)}>Nueva partida</MenuItem>
            {!menuGame.builtin && (
              <MenuItem icon={Pencil} onClick={() => navigate(`edit/${menuGame.id}`)}>Editar juego</MenuItem>
            )}
            <MenuItem icon={Copy} onClick={() => navigate(`duplicate/${menuGame.id}`)}>Duplicar y editar</MenuItem>
            {!menuGame.builtin && (
              <MenuItem icon={Trash2} danger onClick={() => removeGame(menuGame)}>Eliminar juego</MenuItem>
            )}
          </div>
        )}
      </BottomSheet>
    </div>
  )
}

function MenuItem({ icon: Icon, children, danger, ...props }) {
  return (
    <button className={`flex h-14 w-full items-center gap-3 rounded-2xl bg-chip px-4 font-semibold active:bg-chip-strong ${danger ? 'text-neg' : ''}`} {...props}>
      <Icon size={20} /> {children}
    </button>
  )
}
