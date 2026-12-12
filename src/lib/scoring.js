// Todo se deriva de match.actions: totales, rondas, ranking y fin de partida.

export const isAscending = (winType) => winType === 'lowest' || winType === 'limit'
export const needsTarget = (winType) => winType === 'target' || winType === 'limit'

export function roundActions(match) {
  return match.actions.filter((a) => a.type === 'round')
}

export function roundLimit(match) {
  const t = match.template
  if (t.mode !== 'rounds') return null
  if (t.rounds?.names?.length) return t.rounds.names.length
  return match.settings.roundLimit || null
}

export function roundName(match, index) {
  return match.template.rounds?.names?.[index] ?? null
}

// ---------- Generala / Yahtzee ----------

// { [playerId]: { [categoryId]: { value, crossed, count } } }
export function diceGrid(match) {
  const grid = Object.fromEntries(match.players.map((p) => [p.id, {}]))
  const cats = Object.fromEntries((match.template.dice?.categories ?? []).map((c) => [c.id, c]))
  for (const a of match.actions) {
    if (a.type !== 'dice') continue
    for (const it of a.items) {
      const row = grid[it.playerId]
      if (!row) continue
      const cat = cats[it.category]
      if (cat?.kind === 'repeat') {
        const prev = row[it.category] ?? { value: 0, count: 0 }
        row[it.category] = { value: prev.value + it.value, count: prev.count + 1 }
      } else {
        row[it.category] = { value: it.value, crossed: !!it.crossed, label: it.label, instantWin: !!it.instantWin }
      }
    }
  }
  return grid
}

export function diceTotals(match, grid = diceGrid(match)) {
  const cats = match.template.dice?.categories ?? []
  const bonusRule = match.settings.upperBonus ?? null
  const out = {}
  for (const p of match.players) {
    const row = grid[p.id]
    let upperSum = 0, lowerSum = 0
    for (const c of cats) {
      const v = row[c.id]?.value ?? 0
      if (c.section === 'upper') upperSum += v
      else lowerSum += v
    }
    const bonus = bonusRule && upperSum >= bonusRule.threshold ? bonusRule.bonus : 0
    out[p.id] = { upper: upperSum, bonus, lower: lowerSum, total: upperSum + bonus + lowerSum }
  }
  return out
}

export function diceRequiredCats(match) {
  return (match.template.dice?.categories ?? []).filter((c) => c.kind !== 'repeat' && !c.optional)
}

export function diceFilledCount(match, grid, playerId) {
  return diceRequiredCats(match).filter((c) => grid[playerId]?.[c.id]).length
}

// Jugador al que le toca: el primero (en orden) con menos casillas completas.
export function diceCurrentPlayer(match, grid = diceGrid(match)) {
  let best = null, bestCount = Infinity
  for (const p of match.players) {
    const n = diceFilledCount(match, grid, p.id)
    if (n < bestCount) { best = p.id; bestCount = n }
  }
  return best
}

// ---------- Totales y ranking ----------

export function totals(match) {
  if (match.template.mode === 'dice') {
    const t = diceTotals(match)
    return Object.fromEntries(Object.entries(t).map(([k, v]) => [k, v.total]))
  }
  const res = Object.fromEntries(match.players.map((p) => [p.id, 0]))
  for (const a of match.actions) for (const it of a.items) if (it.playerId in res) res[it.playerId] += it.value
  return res
}

function instantWinner(match) {
  for (const a of match.actions) for (const it of a.items) if (it.instantWin) return it.playerId
  return null
}

// Devuelve [{ player, total, position }] ordenado según la condición de victoria.
export function ranking(match, tot = totals(match)) {
  const asc = isAscending(match.settings.winType)
  const iw = instantWinner(match)
  const list = match.players.map((p) => ({ player: p, total: tot[p.id] ?? 0 }))
  list.sort((a, b) => {
    if (iw) {
      if (a.player.id === iw) return -1
      if (b.player.id === iw) return 1
    }
    return asc ? a.total - b.total : b.total - a.total
  })
  let pos = 0, prev = null
  list.forEach((r, i) => {
    const tieKey = iw && r.player.id === iw ? 'iw' : r.total
    if (tieKey !== prev) { pos = i + 1; prev = tieKey }
    r.position = pos
  })
  return list
}

// Líderes actuales (puede haber empate). Vacío si nadie anotó.
export function leaders(match, tot = totals(match)) {
  if (match.actions.length === 0) return []
  return ranking(match, tot).filter((r) => r.position === 1).map((r) => r.player.id)
}

// ¿La partida debe terminar automáticamente? Devuelve el motivo o null.
export function finishReason(match) {
  const { winType, target } = match.settings
  const mode = match.template.mode
  if (mode === 'dice') {
    if (instantWinner(match)) return 'Generala servida'
    const grid = diceGrid(match)
    const need = diceRequiredCats(match).length
    if (match.players.every((p) => diceFilledCount(match, grid, p.id) >= need)) return 'Tabla completa'
    return null
  }
  if (needsTarget(winType) && target) {
    const tot = totals(match)
    const reached = Object.values(tot).some((v) => v >= target)
    if (reached) return winType === 'limit' ? `Alguien llegó a ${target}` : `Meta de ${target} alcanzada`
  }
  const lim = roundLimit(match)
  if (lim && roundActions(match).length >= lim) return `${lim} rondas completadas`
  return null
}
