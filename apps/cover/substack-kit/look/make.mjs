// Draws every picture the Substack site uses, in the look of makeyourmindup.ai: flat sheets, headlines set line by line
// to the full measure by the site's own setter (../../lib/bill.ts), Epunda Slab for the small words, thick ink rules.
// Run: npx tsx substack-kit/look/make.mjs <folder to write to> [post numbers, comma separated]
// Each series has one edge between its two sheets, large enough to know at the smallest size Substack shows:
// follow.the.money a torn receipt, under.the.hood a lifted lid, mind.the.gap a platform gap, everything else a rule.
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { billGap, billLines, billSize, CAP } from '../../lib/bill.ts'

const here = path.dirname(fileURLToPath(import.meta.url))
const { chromium } = createRequire(process.env.KIT_MODULES ?? import.meta.url)('playwright')
const out = path.resolve(process.argv[2] ?? 'substack-look')
const only = process.argv[3]?.split(',').map(Number)
export const C = { butter: '#ffd84d', coral: '#ff6a4d', lilac: '#b7a6ff', mint: '#7ef0c0', cream: '#f4efe4', ink: '#0c1512' }
const posts = JSON.parse(readFileSync(path.join(here, 'covers.json'), 'utf8'))

const W = 1800, H = 1200
// What every frame keeps: Substack shows the whole 3:2 picture, a phone keeps the middle 16:9 (y 94 to 1106) and a link
// preview keeps the middle 2:1 (y 150 to 1050). Every word, logo and face stays inside this box.
const SAFE = { x: 72, y: 162, w: 1656, h: 876 }
const right = SAFE.x + SAFE.w
// The Substack page behind every cover is ink, so no sheet is ink, and beside a cream sheet the platform gap is lit.
const band = (a, b) => (b === 'cream' ? [a === 'butter' ? C.coral : C.butter, C.ink] : [C.ink, C.cream])
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
export const b64 = (f) => readFileSync(path.join(here, f)).toString('base64')
const font = (name) => readFileSync(path.join(here, '../../app/fonts', name)).toString('base64')
export const n = (x) => +x.toFixed(2)

// ---- headlines -----------------------------------------------------------------------------------------------------
/** Every sensible way to set `text` in a measure of `width`, with the height each comes to. */
export function settings(text, width, maxCap = 470, gap = 30) {
  const seen = new Map()
  for (let target = 90; target <= 980; target += 30) {
    const set = { width, target, gap, maxCap }
    const lines = billLines(text, set)
    const key = lines.map((l) => l.text).join('|')
    if (seen.has(key)) continue
    const g = billGap(lines, set), caps = lines.map((l) => billSize(l, set) * CAP)
    const short = Math.min(...lines.map((l) => (billSize(l, set) * l.w) / width))
    const joins = lines.slice(0, -1).filter((l) => /\s?(a|an|the|and|or|of|to|in|on|for|with|your|is|its|own)$/i.test(l.text)).length
    seen.set(key, { lines, set, g, caps, h: caps.reduce((s, c) => s + c, 0) + g * (lines.length - 1), uneven: Math.max(...caps) / Math.min(...caps), short, joins })
  }
  return [...seen.values()]
}
export function draw(best, x, y, fill) {
  let top = y
  return best.lines.map((l, k) => {
    const size = billSize(l, best.set), base = top + best.caps[k]
    top = base + best.g
    return `<text class="ink" x="${n(x - l.l * size)}" y="${n(base)}" font-size="${n(size * 0.9985)}" fill="${fill}" font-family="Anton">${esc(l.text.toUpperCase())}</text>`
  }).join('')
}
export const slab = (text, x, y, size, fill, weight = 700) => `<text class="ink" x="${x}" y="${n(y)}" font-size="${size}" font-weight="${weight}" fill="${fill}" font-family="Epunda Slab">${esc(text)}</text>`

// ---- pictures and logos --------------------------------------------------------------------------------------------
const LOGO = { claude: 'claude-cream', openai: 'openai-symbol-cream', deepseek: 'deepseek-symbol-cream', muse: 'muse-cream', grok: 'grok-mark', google: 'google-cream', anthropic: 'anthropic-symbol-cream', meta: 'meta-cream',
  amazon: 'amazon-cream', shopify: 'shopify-light', walmart: 'walmart-cream', higgsfield: 'higgsfield', n8n: 'n8n', cloudflare: 'cloudflare', apple: 'apple-cream', suno: 'suno-logo-cream', warner: 'warner-music-group-cream', bing: 'microsoftbing' }
function logoSvg(name, fill) {
  let s = readFileSync(path.join(here, 'logos', LOGO[name] + '.svg'), 'utf8').replace(/<\?xml[^>]*>|<!--[\s\S]*?-->/g, '')
  s = s.replace(/#F4EFE4|#FCFCFC|#D1FE17|(?<=fill[:=]"?)white/gi, fill)
  s = s.replace(/(_4_") class="st2"/g, `$1 fill="${fill}"`) // Shopify's own version for light paper: the bag stays green, the word goes dark
  const root = s.match(/<svg[^>]*>/)[0]
  let tidy = root.replace(/\s(width|height|class|style)="[^"]*"/g, '')
  if (!/\sfill="/.test(tidy)) tidy = tidy.replace('<svg', `<svg fill="${fill}"`)
  if (!/xmlns=/.test(tidy)) tidy = tidy.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"')
  return s.replace(root, tidy)
}
const ratio = {} // width over height of each logo's own ink, and the viewBox that holds just that ink
async function measureLogos(page) {
  for (const name of Object.keys(LOGO)) {
    const src = logoSvg(name, '#000000'), vb = src.match(/viewBox="([^"]+)"/)[1].split(/[\s,]+/).map(Number)
    const box = await page.evaluate(async ({ src, vb }) => {
      const w = 900, h = Math.round((900 * vb[3]) / vb[2]), im = new Image()
      im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(src.replace('<svg', `<svg width="${w}" height="${h}"`)); await im.decode()
      const c = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = c.getContext('2d'); g.drawImage(im, 0, 0, w, h)
      const d = g.getImageData(0, 0, w, h).data; let x0 = w, y0 = h, x1 = 0, y1 = 0
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 20) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y) }
      return [x0 / w, y0 / h, (x1 + 1) / w, (y1 + 1) / h]
    }, { src, vb })
    const v = [vb[0] + box[0] * vb[2], vb[1] + box[1] * vb[3], (box[2] - box[0]) * vb[2], (box[3] - box[1]) * vb[3]]
    ratio[name] = { r: v[2] / v[3], v: v.map((x) => +x.toFixed(3)).join(' ') }
  }
}
function logo(name, x, y, w, h, fill) {
  const src = logoSvg(name, fill).replace(/viewBox="[^"]+"/, `viewBox="${ratio[name].v}"`).replace('<svg', '<svg width="1000" height="' + n(1000 / ratio[name].r) + '"')
  return `<image class="ink" x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" href="data:image/svg+xml;base64,${Buffer.from(src).toString('base64')}"/>`
}
/** A row of real logos, all of equal weight to the eye, filling a box. */
function logoRow(names, box, fill, together = false) {
  const space = names.length > 1 ? Math.min(130, box.w * 0.09) : 0
  // A wide word mark is drawn less tall than a round symbol, so none shouts.
  const tall = (name) => (ratio[name].r > 2 ? 0.52 : 1)
  const unit = names.reduce((s, name) => s + ratio[name].r * tall(name), 0)
  const h = Math.min(box.h, (box.w - space * (names.length - 1)) / unit)
  const wide = unit * h + space * (names.length - 1)
  const gap = names.length > 1 && !together ? space + (box.w - wide) / (names.length - 1) : space
  let x = box.x
  return names.map((name) => {
    const hh = h * tall(name), w = hh * ratio[name].r, s = logo(name, x, box.y + (box.h - hh) / 2, w, hh, fill)
    x += w + gap
    return s
  }).join('')
}
const size = {} // of each photo and screenshot
const jpeg = (file) => { const b = readFileSync(path.join(here, 'pics', file + '.jpg')); let i = 2; while (i < b.length) { const m = b[i + 1], len = b.readUInt16BE(i + 2); if (m >= 0xc0 && m <= 0xc3) return { h: b.readUInt16BE(i + 5), w: b.readUInt16BE(i + 7), r: b.readUInt16BE(i + 7) / b.readUInt16BE(i + 5) }; i += 2 + len } }
const PAD = { fortune: ['#fff', 34], duet: ['#fcfbf8', 34], hiring: ['#e9e5dc', 14], chatgpt: ['#1f1f1f', 10], agent: ['#1b2233', 10], charts: ['#fff', 14] } // the page's own colour round a picture
/** A picture's box, whole picture and margin, as wide as fits `w` by `h`. */
function framed(file, w, h) { const [, m] = PAD[file] ?? ['#fff', 10], { r } = jpeg(file), iw = Math.min(w - 2 * m, (h - 2 * m) * r); return { w: iw + 2 * m, h: iw / r + 2 * m, m } }
const shot = (file, x, y, w, h, rule, { m } = framed(file, w, h)) => `<g class="ink"><rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${(PAD[file] ?? ['#fff'])[0]}"/><image x="${n(x + m)}" y="${n(y + m)}" width="${n(w - 2 * m)}" height="${n(h - 2 * m)}" preserveAspectRatio="none" href="data:image/jpeg;base64,${b64('pics/' + file + '.jpg')}"/><rect x="${n(x + 5)}" y="${n(y + 5)}" width="${n(w - 10)}" height="${n(h - 10)}" fill="none" stroke="${rule}" stroke-width="10"/></g>`

// ---- the edge between two sheets, one for each series -----------------------------------------------------------------
const EDGE = { money: { h: 60, above: 52, below: 54 }, hood: { h: 118, above: 36, below: 52 }, gap: { h: 96, above: 54, below: 56 }, '': { h: 12, above: 54, below: 56 } }
/** The top sheet runs down to `y`, and the edge itself hangs below it. */
export function acrossEdge(series, y, a, b) {
  const base = `<rect width="${W}" height="${H}" fill="${C[b]}"/>`
  if (series === 'money') {
    const t = W / 15
    return base + `<path d="M0 0H${W}V${n(y)}${Array.from({ length: 15 }, (_, k) => `L${n(W - (k + 0.5) * t)} ${n(y + 60)}L${n(W - (k + 1) * t)} ${n(y)}`).join('')}Z" fill="${C[a]}"/>`
  }
  if (series === 'hood') return base + `<path d="M0 0H${W}V${n(y)}L0 ${n(y + 118)}Z" fill="${C[a]}"/><path d="M0 ${n(y + 118)}L${W} ${n(y)}V${n(y + 118)}Z" fill="${C.ink}"/>`
  if (series === 'gap') return base + `<rect width="${W}" height="${n(y)}" fill="${C[a]}"/><rect y="${n(y)}" width="${W}" height="96" fill="${band(a, b)[0]}"/><rect y="${n(y + 20)}" width="${W}" height="20" fill="${band(a, b)[1]}"/>`
  return base + `<rect width="${W}" height="${n(y)}" fill="${C[a]}"/><rect y="${n(y)}" width="${W}" height="12" fill="${C.ink}"/>`
}
/** Beside a photograph: the same edge, standing up. Drawn over the photo in the sheet's colour, ending at `x`. */
export function uprightEdge(series, x, top, a, b) {
  const c = C[a]
  if (series === 'money') { const t = 120; let d = `M${x - 4} ${top}`; for (let y = top; y < H; y += t) d += `L${x + 60} ${y + t / 2}L${x - 4} ${y + t}`; return `<path d="${d}Z" fill="${c}"/>` }
  if (series === 'hood') return `<path d="M${x - 4} ${top - 2}H${x + 162}L${x + 12} ${H}H${x - 4}Z" fill="${c}"/><path d="M${x + 150} ${top}L${x} ${H}H${x + 22}L${x + 172} ${top}Z" fill="${C.ink}"/>`
  if (series === 'gap') return `<rect x="${x - 4}" y="0" width="100" height="${H}" fill="${band(a, b)[0]}"/><rect x="${x + 14}" y="0" width="20" height="${H}" fill="${band(a, b)[1]}"/>`
  return `<rect x="${x - 4}" y="${top}" width="14" height="${H}" fill="${C.ink}"/>`
}

// ---- the layouts -----------------------------------------------------------------------------------------------------
export const pick = (list, score) => list.reduce((best, s) => { const v = score(s); return best && best.v <= v ? best : { v, s } }, null).s
export const shape = (s) => 0.32 * (s.uneven - 1) + 1.4 * (1 - s.short) + 0.1 * s.joins

/** One sheet, one headline, edge to edge, between two thick rules. */
function full(p) {
  const s = pick(settings(p.one, SAFE.w, 520).filter((s) => s.h <= SAFE.h - 40), (s) => (SAFE.h - 40 - s.h) / SAFE.h + shape(s))
  const y = SAFE.y + (SAFE.h - s.h) / 2, bar = y - 96
  return `<rect width="${W}" height="${H}" fill="${C[p.b]}"/><rect y="${n(bar)}" width="${W}" height="${n(H - 2 * bar)}" fill="${C.ink}"/><rect y="${n(bar + 12)}" width="${W}" height="${n(H - 2 * bar - 24)}" fill="${C[p.a]}"/>` + draw(s, SAFE.x, y, C.ink)
}
/** A huge number beside the words. */
function number(p) {
  const wide = 640, x2 = SAFE.x + wide + 150
  const num = pick(settings(p.num, wide, 900), (s) => s.lines.length)
  const s = pick(settings(p.one, right - x2, 420).filter((s) => s.h <= SAFE.h), (s) => Math.abs(num.h - s.h) / SAFE.h + shape(s))
  const X = SAFE.x + wide + 72
  return `<rect width="${W}" height="${H}" fill="${C[p.a]}"/><rect width="${X}" height="${H}" fill="${C[p.b]}"/><rect x="${X}" width="12" height="${H}" fill="${C.ink}"/>` +
    draw(num, SAFE.x, (H - num.h) / 2, C.ink) + draw(s, x2, (H - s.h) / 2, C.ink)
}
/** The words in a column; beside them a face, or a sheet holding real logos and a real screenshot. Substack lays a play
 *  button over the middle of every video's cover (up to 178 from the centre on its smallest cards), so a video's words
 *  stay in a 636 column and its pictures start past the button. It also lays the running time over the bottom left
 *  corner (from y 998), so everything on a video's cover ends above that. `flip` puts the picture on the left. */
function beside(p) {
  const foot = p.video ? 985 : SAFE.y + SAFE.h, high = foot - SAFE.y, mid = SAFE.y + high / 2
  const wide = p.panel?.length === 1 && ratio[p.panel[0]].r > 2.4
  const [from, to] = p.video ? [840, 840] : p.panel ? (wide ? [900, 960] : [760, 860]) : [620, 860]
  let best
  for (let pw = from; pw <= to; pw += 20) {
    const w = p.video ? 636 : W - pw - SAFE.x - (p.series === 'hood' ? 72 : p.series === 'gap' ? 92 : p.series === '' ? 70 : 50), by = p.by && p.who ? wrap(p.by, 44, w) : []
    const words = p.who ? 60 + by.length * 54 : 0, room = high - (words ? words + 56 : 0)
    for (const s of settings(p.one, w, 420)) {
      if (s.h > room) continue
      const v = 1.5 * (room - s.h) / room + (p.video || p.panel ? 0.5 : 1) * shape(s) + (p.panel || p.video ? 0 : Math.abs(pw - 740) / 1600)
      if (!best || v < best.v) best = { v, s, pw, w, by, room }
    }
  }
  const { s, pw, w, by, room } = best, x = W - pw, top = p.panel ? 0 : SAFE.y, ph = H - top
  const left = p.flip ? 0 : x, tx = p.flip ? right - w : SAFE.x
  const y0 = foot - by.length * 54, head = SAFE.y + (p.who ? 0 : (high - s.h) / 2)
  const words = p.who ? slab(p.who, tx, y0 - (by.length ? 8 : 0), 62, C.ink, 800) + by.map((l, k) => slab(l, tx, y0 + 50 + k * 54, 44, C.ink, 600)).join('') : ''
  const free = room - s.h, row = Math.min(210, free - 90)
  const marks = p.marks && row > 90 ? logoRow(p.marks, { x: tx, y: SAFE.y + s.h + 56 + (free - 56 - row) / 2, w: w * 0.94, h: row }, C.ink, true) : ''
  let art
  if (p.panel) {
    const bw = pw - 72 - (p.series === 'hood' ? 215 : p.video ? 140 : 170), bx = p.flip ? SAFE.x : x + pw - 72 - bw, gap = 72, n = p.panel.length
    const tallest = n === 1 ? 640 : p.panel.some((k) => k.startsWith('shot:')) ? 220 : (high - gap * (n - 1)) / n
    const parts = p.panel.map((k) => {
      if (k.startsWith('shot:')) { const f = framed(k.slice(5), bw, 620); return { ...f, k: k.slice(5), shot: true, all: f.h + (p.by ? 74 : 0) } }
      const { r } = ratio[k], h = Math.min(tallest, bw / r); return { k, h, w: h * r, all: h }
    })
    const mixed = parts.some((q) => q.shot)
    let y = mid - (parts.reduce((t, q) => t + q.all, 0) + gap * (n - 1)) / 2
    art = `<rect x="${left}" width="${pw}" height="${H}" fill="${C[p.b]}"/>` + parts.map((q) => {
      const at = mixed ? bx : bx + (bw - q.w) / 2, y1 = y
      y += q.all + gap
      return q.shot ? shot(q.k, at, y1, q.w, q.h, C.ink) + (p.by ? slab(p.by, at, y1 + q.h + 62, 46, C.ink, 650) : '') : logo(q.k, at, y1, q.w, q.h, C.ink)
    }).join('')
  } else {
    const { r } = jpeg(p.face), sc = Math.max(pw / r, ph) // the photo's drawn height
    art = `<svg x="${left}" y="${top}" width="${pw}" height="${ph}" viewBox="0 0 ${pw} ${ph}"><image x="${n((pw - sc * r) * (p.at ?? 0.5))}" y="0" width="${n(sc * r)}" height="${n(sc)}" preserveAspectRatio="none" href="data:image/jpeg;base64,${b64('pics/' + p.face + '.jpg')}"/></svg>`
  }
  const edge = uprightEdge(p.series, x, top, p.a, p.b)
  return `<rect width="${W}" height="${H}" fill="${C[p.a]}"/>` + art + (p.flip ? `<g transform="translate(${W} 0) scale(-1 1)">${edge}</g>` : edge) + draw(s, tx, head, C.ink) + marks + words
}
/** Two headlines, one on each sheet, each in the middle of its own sheet. */
function pair(p) {
  const e = EDGE[p.series].h, all = []
  for (const most of [640, 560, 480, 420]) for (const one of settings(p.one, SAFE.w, most)) for (const two of settings(p.two, SAFE.w, most)) {
    const free = H - e - one.h - two.h - 2 * SAFE.y, inner = free / 2
    if (inner < 52 || (p.series === 'hood' && inner < 40)) continue
    all.push({ one, two, v: free / H + shape(one) + shape(two) + 0.05 * Math.max(0, one.h / two.h - 2.4) })
  }
  const b = all.reduce((x, y) => (y.v < x.v ? y : x)), F = H - e - b.one.h - b.two.h
  const outer = Math.max(SAFE.y, F / 4), inner = (F - 2 * outer) / 2, y = outer + b.one.h + inner
  return acrossEdge(p.series, y, p.a, p.b) + draw(b.one, SAFE.x, outer, C.ink) + draw(b.two, SAFE.x, y + e + inner, C.ink)
}
/** Words above the edge; below it a real screenshot or real logos, with or without more words beside them. */
function stacked(p) {
  if (p.shots) {
    const w = (SAFE.w - 40 * (p.shots.length - 1)) / p.shots.length, h = framed(p.shots[0], w, 900).h, e = EDGE[p.series].h
    const one = pick(settings(p.one, SAFE.w, 430).filter((s) => s.h + h + e + 200 < SAFE.h), shape), spare = (SAFE.h - one.h - h - 78 - e) / 3
    const y = SAFE.y + spare * 0.4 + one.h + spare, y2 = y + e + spare
    return acrossEdge(p.series, y, p.a, p.b) + draw(one, SAFE.x, SAFE.y + spare * 0.4, C.ink) +
      p.shots.map((f, k) => shot(f, SAFE.x + k * (w + 40), y2, w, h, C.ink)).join('') + slab(p.by, SAFE.x, y2 + h + 62, 48, C.ink, 650)
  }
  const e = EDGE[p.series], avail = SAFE.h - e.h - e.above - e.below, all = [], cap = p.shot ? 78 : 0
  const unit = p.logos?.reduce((s, name) => s + ratio[name].r * (ratio[name].r > 2 ? 0.52 : 1), 0)
  for (const one of settings(p.one, SAFE.w, 430)) {
    const h2 = avail - one.h
    if (h2 < 190) continue
    if (!p.two) {
      const f = p.shot ? framed(p.shot, SAFE.w, h2 - cap) : null
      all.push({ one, h2, f, v: shape(one) + (f ? 1 - f.w / SAFE.w + (h2 - cap - f.h) / avail : Math.abs(h2 - 380) / 600) })
      continue
    }
    for (let w2 = 460; w2 <= 1100; w2 += 20) for (const two of settings(p.two, w2, 420)) {
      if (two.h > h2) continue
      const wp = SAFE.w - w2 - 70, f = p.shot ? framed(p.shot, wp, h2 - cap) : null
      if (f && (f.w < 600 || p.by.length * 25 > wp)) continue
      const ph = f ? f.h + cap : Math.min(h2, (wp - (p.logos.length - 1) * 60) / unit)
      all.push({ one, two, h2, w2, wp, f, v: shape(one) + shape(two) + 1.3 * (h2 - two.h) / h2 + 1.1 * (h2 - ph) / h2 + (f ? 2.2 * (wp - f.w) / wp + Math.max(0, 860 - f.w) / 500 : 0) })
    }
  }
  const b = all.reduce((x, y) => (y.v < x.v ? y : x)), ink = C.ink, flip = p.i % 2 === 1
  // What the lower half does not need goes back as even air: above the edge, below it and at the foot.
  const used = Math.max(b.two?.h ?? 0, b.f ? b.f.h + cap : 0, p.logos && !b.two ? b.h2 : 0), spare = p.logos && !b.two ? 0 : b.h2 - used
  const top = SAFE.y + spare * 0.2, y = top + b.one.h + e.above + spare * 0.15, y2 = y + e.h + e.below + spare * 0.2
  let s = acrossEdge(p.series, y, p.a, p.b) + draw(b.one, SAFE.x, top, C.ink)
  const at = (h) => y2 + (used - h) / 2
  if (b.two) s += draw(b.two, flip ? SAFE.x : right - b.w2, at(b.two.h), ink)
  if (p.shot) {
    const x = !b.two ? SAFE.x : flip ? right - b.f.w : SAFE.x
    s += shot(p.shot, x, at(b.f.h + cap), b.f.w, b.f.h, ink) + slab(p.by, x, at(b.f.h + cap) + b.f.h + 62, 48, ink, 650)
  } else s += logoRow(p.logos, { x: b.two && flip ? right - b.wp : SAFE.x, y: y2, w: b.two ? b.wp : SAFE.w, h: b.two ? used : b.h2 }, ink)
  return s
}
/** A caption on one line if it fits, else on two of near equal length. */
function wrap(text, px, w) {
  const long = (t) => t.length * px * 0.47
  if (long(text) <= w) return [text]
  const words = text.split(' ')
  return words.slice(1).map((_, k) => [words.slice(0, k + 1).join(' '), words.slice(k + 1).join(' ')]).reduce((a, b) => (Math.max(...b.map(long)) < Math.max(...a.map(long)) ? b : a))
}
export const cover = (p) => (p.face || p.panel ? beside(p) : p.num ? number(p) : p.shot || p.shots || p.logos ? stacked(p) : p.two ? pair(p) : full(p))

export const FONTS = `@font-face{font-family:Anton;src:url(data:font/ttf;base64,${font('Anton-Regular.ttf')})}` +
  `@font-face{font-family:"Epunda Slab";font-weight:300 650;src:url(data:font/ttf;base64,${font('EpundaSlab-Regular.ttf')})}@font-face{font-family:"Epunda Slab";font-weight:651 900;src:url(data:font/ttf;base64,${font('EpundaSlab-Bold.ttf')})}`
export const pageOf = (svg, w, h) => `<!doctype html><style>${FONTS}*{margin:0}svg text{font-kerning:normal}</style><svg id="art" xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="display:block">${svg}</svg>`

/** The box the words, logos, screenshots and faces really fill, found by drawing them alone and reading the pixels. */
async function inkBox(page, w, h, button) {
  await page.addStyleTag({ content: '#art *{visibility:hidden}#art .ink,#art .ink *{visibility:visible}body{background:#0f0}' })
  const b = (await page.screenshot({ clip: { x: 0, y: 0, width: w, height: h } })).toString('base64')
  return page.evaluate(async ({ b, w, h, button }) => {
    const im = new Image(); im.src = 'data:image/png;base64,' + b; await im.decode()
    const c = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = c.getContext('2d'); g.drawImage(im, 0, 0)
    const d = g.getImageData(0, 0, w, h).data; let x0 = w, y0 = h, x1 = 0, y1 = 0, under = 0
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (Math.abs(d[i]) + Math.abs(d[i + 1] - 255) + Math.abs(d[i + 2]) > 60) { if (button && Math.hypot(x - w / 2, y - h / 2) < 178) under++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y } }
    return [x0, y0, x1 + 1, y1 + 1, under / (Math.PI * 178 * 178)]
  }, { b, w, h, button })
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: W, height: H } })
  await measureLogos(page)
  mkdirSync(out, { recursive: true })
  const bad = []
  for (const p of posts) {
    if (only && !only.includes(p.i)) continue
    const words = [p.num, p.one, p.two].filter(Boolean).join(' ')
    if (words.split(/\s+/).length > 7) bad.push(`${p.i}: more than 7 words`)
    await page.setContent(pageOf(cover(p), W, H)); await page.evaluate(() => document.fonts.ready)
    const dir = path.join(out, 'batch-' + p.batch); mkdirSync(dir, { recursive: true })
    await page.screenshot({ path: path.join(dir, `${String(p.i + 1).padStart(2, '0')}-${words.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40).replace(/-$/, '')}.png`) })
    const [x0, y0, x1, y1, under] = await inkBox(page, W, H, p.video)
    if (under > 0.004) bad.push(`${p.i}: ${(under * 100).toFixed(1)}% of the play button sits on words or logos`)
    if (x0 < SAFE.x - 3 || x1 > right + 3 || y0 < 152 || y1 > (p.video ? 990 : 1048)) bad.push(`${p.i}: ink at ${[x0, y0, x1, y1]} leaves the safe box`)
  }
  for (const key of ['all', 'money', 'hood', 'gap']) posts.filter((p) => key === 'all' || p.series === key).forEach((p, k, l) => { if (k && l[k - 1].a === p.a) bad.push(`${l[k - 1].i} and ${p.i}: the same sheet colour side by side (${key})`) })
  console.log(bad.length ? bad.join('\n') : 'every cover: 7 words or fewer, nothing outside the safe box, no two neighbours the same colour')
  await browser.close()
}
