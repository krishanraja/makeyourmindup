// The pictures the Substack site itself uses: square logo, wordmark, welcome page, email banner, share picture and one
// mark for each section. Run after make.mjs, into the same folder: npx tsx substack-kit/look/brand.mjs <folder>
import { readFileSync, readdirSync, mkdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { C, draw, pageOf, pick, settings, shape } from './make.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const { chromium } = createRequire(process.env.KIT_MODULES ?? import.meta.url)('playwright')
const out = path.resolve(process.argv[2] ?? 'substack-look'), dir = path.join(out, 'brand'); mkdirSync(dir, { recursive: true })
const file = (f) => readFileSync(path.join(here, '../../public/hub', f), 'utf8')
const RATIO = 798.6947 / 89
const wordmark = (x, y, w) => `<svg x="${x}" y="${y}" width="${w}" height="${w / RATIO}" ${file('wordmark-on-colour.svg').match(/viewBox="[^"]+" color="[^"]+" fill="[^"]+"/)[0]}>${file('wordmark-on-colour.svg').replace(/^[\s\S]*?<svg[^>]*>|<\/svg>\s*$/g, '')}</svg>`
const mark = (cx, cy, size, c) => `<svg x="${cx - size / 2}" y="${cy - size / 2}" width="${size}" height="${size}" viewBox="12 16 88 88"><path d="M50 17a38 38 0 0 0 0 76z" fill="${c}"/><path d="M62 27a38 38 0 0 1 0 76z" fill="${c}"/></svg>`
const cover = (no) => { for (const b of ['batch-1', 'batch-2', 'batch-3']) for (const f of readdirSync(path.join(out, b))) if (f.startsWith(String(no).padStart(2, '0') + '-')) return 'data:image/png;base64,' + readFileSync(path.join(out, b, f)).toString('base64') }

const browser = await chromium.launch(), page = await browser.newPage()
async function save(name, w, h, svg, clear = false) {
  await page.setViewportSize({ width: w, height: h }); await page.setContent(pageOf(svg, w, h)); await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: path.join(dir, name + '.png'), omitBackground: clear })
}
const sheet = (w, h, c, y = 0) => `<rect y="${y}" width="${w}" height="${h}" fill="${c}"/>`

await save('square-logo', 1024, 1024, sheet(1024, 1024, C.butter) + mark(512, 512, 760, C.ink))
await save('wordmark-wide', 2400, Math.round(2400 / RATIO), wordmark(0, 0, 2400), true)
await save('email-banner', 2200, 440, sheet(2200, 440, C.butter) + wordmark(110, (424 - 1980 / RATIO) / 2, 1980) + sheet(2200, 16, C.ink, 424))
{ // Welcome page: a poster on the page's ink, the name over three real covers.
  const w = 2040, pad = 72, iw = w - 2 * pad, y = pad + iw / RATIO + 60, cw = (iw - 2 * 36) / 3, ch = (cw * 2) / 3, h = Math.round(y + ch + pad)
  await save('welcome', w, h, sheet(w, h, C.butter) + wordmark(pad, pad, iw) + [12, 20, 19].map((no, k) => `<image x="${pad + k * (cw + 36)}" y="${y}" width="${cw}" height="${ch}" href="${cover(no)}"/>`).join(''))
}
{ // Share picture: the site's own line, over the name.
  const w = 2400, h = 1260, foot = 300, s = pick(settings('AI news for the creative industries, every morning', w - 240, 420).filter((t) => t.h < h - foot - 200), (t) => (3 * (h - foot - 200 - t.h)) / h + shape(t) / 2)
  await save('share', w, h, sheet(w, h, C.butter) + draw(s, 120, (h - foot - s.h) / 2, C.ink) + sheet(w, foot, C.ink, h - foot) +
    `<svg x="120" y="${h - foot / 2 - 2160 / RATIO / 2}" width="2160" height="${2160 / RATIO}" viewBox="0 0 798.6947 89" color="${C.cream}" fill="${C.mint}">${file('wordmark-on-colour.svg').replace(/^[\s\S]*?<svg[^>]*>|<\/svg>\s*$/g, '')}</svg>`)
}
// One mark for each section: its word, and the edge its covers carry.
const word = (t, y, c) => { const s = settings(t, 864, 520)[0]; return { h: s.h, svg: draw(s, 80, y, c) } }
const T = 1024 / 5
await save('section-follow-the-money', 1024, 1024, sheet(1024, 1024, C.ink) + `<path d="M0 0H1024V600${[...Array(5)].map((_, k) => `L${1024 - (k + 0.5) * T} 740L${1024 - (k + 1) * T} 600`).join('')}Z" fill="${C.butter}"/>` + word('Money', 330 - word('Money', 0).h / 2, C.ink).svg)
await save('section-under-the-hood', 1024, 1024, sheet(1024, 1024, C.lilac) + `<path d="M0 0H1024V470L0 760Z" fill="${C.lilac}"/><path d="M0 760L1024 470V760Z" fill="${C.ink}"/><rect y="760" width="1024" height="264" fill="${C.mint}"/>` + word('Hood', 250 - word('Hood', 0).h / 2 + 10, C.ink).svg)
await save('section-mind-the-gap', 1024, 1024, sheet(1024, 1024, C.coral) + sheet(1024, 190, C.ink, 640) + sheet(1024, 40, C.butter, 680) + sheet(1024, 194, C.lilac, 830) + word('Gap', 320 - word('Gap', 0).h / 2, C.ink).svg)
await browser.close()
