// 12 colores de ficha bien distinguibles y legibles sobre papel claro.
export const PALETTE = [
  '#d63c27', // tomate
  '#2f5bd3', // azul
  '#2e8b57', // verde
  '#e0a526', // mostaza
  '#8e44ad', // violeta
  '#d94f8a', // rosa
  '#1c96a3', // petróleo
  '#e8772e', // naranjo
  '#7fa32b', // lima
  '#2b2622', // tinta
  '#8b5a2b', // café
  '#5ba4e6', // celeste
]

export function firstFreeColor(used) {
  return PALETTE.find((c) => !used.includes(c)) ?? PALETTE[used.length % PALETTE.length]
}

export function nextColor(current, used) {
  const start = PALETTE.indexOf(current)
  for (let i = 1; i <= PALETTE.length; i++) {
    const c = PALETTE[(start + i) % PALETTE.length]
    if (!used.includes(c)) return c
  }
  return current
}

// Texto legible encima de un color de fondo
export function contrastText(hex) {
  const n = parseInt(hex.replace('#', ''), 16)
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255
  return (r * 299 + g * 587 + b * 114) / 1000 > 150 ? '#0f172a' : '#ffffff'
}
