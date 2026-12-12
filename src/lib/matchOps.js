// Operaciones puras sobre una partida: reciben un match y devuelven uno nuevo.
import { uid } from './id'
import { finishReason, roundActions } from './scoring'

export function createMatch(template, players, settings) {
  const now = Date.now()
  return {
    id: uid(),
    templateId: template.id,
    template: structuredClone(template), // copia: editar el juego después no rompe la partida
    players: players.map((p) => ({ id: p.id ?? uid(), name: p.name, color: p.color })),
    settings,
    status: 'active',
    finishReason: null,
    draft: {},
    draftOrder: [],
    draftWinner: null, // jugador marcado como "recibe la suma de los demás"
    actions: [],
    ui: { quickSet: 0 },
    startedAt: now,
    updatedAt: now,
    finishedAt: null,
  }
}

function touch(m) {
  return { ...m, updatedAt: Date.now() }
}

function evaluate(m) {
  const reason = finishReason(m)
  if (reason && m.status !== 'finished') return { ...m, status: 'finished', finishReason: reason, finishedAt: Date.now() }
  if (!reason && m.status === 'finished' && m.finishReason !== 'manual') return { ...m, status: 'active', finishReason: null, finishedAt: null }
  return m
}

// ----- Modo por rondas -----

export function setDraft(m, playerId, value) {
  const draft = { ...m.draft }
  const order = m.draftOrder.filter((id) => id !== playerId)
  if (value === null || value === undefined || Number.isNaN(value)) delete draft[playerId]
  else {
    draft[playerId] = value
    order.push(playerId)
  }
  const draftWinner = m.draftWinner === playerId ? null : m.draftWinner
  return touch({ ...m, draft, draftOrder: order, draftWinner })
}

// Marca al ganador de la ronda: al guardar recibe la suma (en positivo) de lo anotado por los demás.
export function setDraftWinner(m, playerId) {
  const draft = { ...m.draft }
  delete draft[playerId]
  const order = [...m.draftOrder.filter((id) => id !== playerId && id !== m.draftWinner), playerId]
  return touch({ ...m, draft, draftOrder: order, draftWinner: playerId })
}

export function winnerSum(m) {
  return m.players.reduce((acc, p) => (p.id === m.draftWinner ? acc : acc + Math.abs(m.draft[p.id] ?? 0)), 0)
}

export function commitRound(m) {
  const round = roundActions(m).length + 1
  const sum = winnerSum(m)
  const items = m.players.map((p) =>
    p.id === m.draftWinner ? { playerId: p.id, value: sum, winner: true } : { playerId: p.id, value: m.draft[p.id] ?? 0 },
  )
  const action = { id: uid(), ts: Date.now(), type: 'round', round, items }
  return evaluate(touch({ ...m, actions: [...m.actions, action], draft: {}, draftOrder: [], draftWinner: null }))
}

// ----- Contador libre -----

export function addMove(m, playerId, value) {
  if (!value) return m
  const action = { id: uid(), ts: Date.now(), type: 'move', items: [{ playerId, value }] }
  return evaluate(touch({ ...m, actions: [...m.actions, action] }))
}

// ----- Generala / Yahtzee -----

export function addDice(m, playerId, category, value, extra = {}) {
  const action = { id: uid(), ts: Date.now(), type: 'dice', items: [{ playerId, category, value, ...extra }] }
  return evaluate(touch({ ...m, actions: [...m.actions, action] }))
}

// ----- Generales -----

export function canUndo(m) {
  return m.draftOrder.length > 0 || m.actions.length > 0
}

// Deshace lo último: primero lo anotado en la ronda en curso, luego la última acción guardada.
export function undo(m) {
  if (m.draftOrder.length > 0) {
    const last = m.draftOrder[m.draftOrder.length - 1]
    const draft = { ...m.draft }
    delete draft[last]
    const draftWinner = m.draftWinner === last ? null : m.draftWinner
    return touch({ ...m, draft, draftOrder: m.draftOrder.slice(0, -1), draftWinner })
  }
  if (m.actions.length === 0) return m
  const next = touch({ ...m, actions: m.actions.slice(0, -1), status: 'active', finishReason: null, finishedAt: null })
  return evaluate(next)
}

export function finishManually(m) {
  return touch({ ...m, status: 'finished', finishReason: 'manual', finishedAt: Date.now() })
}

export function reopen(m) {
  return touch({ ...m, status: 'active', finishReason: null, finishedAt: null })
}

export function setQuickSet(m, index) {
  return touch({ ...m, ui: { ...m.ui, quickSet: index } })
}

export function renamePlayer(m, playerId, name) {
  return touch({ ...m, players: m.players.map((p) => (p.id === playerId ? { ...p, name } : p)) })
}
