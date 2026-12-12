// Genera los PNG de la PWA a partir de public/favicon.svg usando Playwright + Chrome.
// Uso: node scripts/make-icons.mjs  (solo hace falta si cambias el icono)
import { chromium } from 'playwright'
import { readFileSync } from 'node:fs'

const svg = readFileSync(new URL('../public/favicon.svg', import.meta.url), 'utf8')
const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage()
async function render(size, file, { maskable = false } = {}) {
  await page.setViewportSize({ width: size, height: size })
  const inner = maskable
    ? `<div style="width:${size}px;height:${size}px;background:#f3ebdd;display:flex;align-items:center;justify-content:center"><div style="width:${size * 0.8}px;height:${size * 0.8}px">${svg}</div></div>`
    : `<div style="width:${size}px;height:${size}px">${svg}</div>`
  await page.setContent(`<html><body style="margin:0;background:transparent">${inner}<style>svg{width:100%;height:100%;display:block}</style></body></html>`)
  await page.screenshot({ path: new URL(`../public/${file}`, import.meta.url).pathname, omitBackground: !maskable })
}
await render(192, 'pwa-192.png')
await render(512, 'pwa-512.png')
await render(512, 'pwa-maskable-512.png', { maskable: true })
await render(180, 'apple-touch-icon.png', { maskable: true })
await browser.close()
console.log('Iconos generados')
