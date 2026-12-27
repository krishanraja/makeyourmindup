import { readFile } from 'node:fs/promises'
import path from 'node:path'
import sharp, { type OverlayOptions } from 'sharp'
import type { HubImage } from './hub'
import type { Story } from './edition'
import { desks } from './desks'
import { billGap, billLines, billReach, billSize, CAP, type BillSetting } from './bill'

// The share picture in the News Bill look (Ruling, Krish, 2026-12-25: this venture takes the look he approved from
// pictures): a butter card, the one-colour mark over an ink rule, a label in the text face, the headline set line by line
// to the full measure as the site sets it (lib/bill.ts), and the photograph where it always was. The two weights of the text face are static cuts
// of the site's own file (scripts/epunda-cuts.py), each under its own family name so the renderer cannot mix them up.
const ink = '#0C1512', butter = '#FFD84D'
export const strapline = 'Creativity, AI and money, simplified.'
const publicDir = path.join(process.cwd(), 'public')
const fontDir = path.join(process.cwd(), 'app', 'fonts')
const faces = {
  headline: ['Anton', 'Anton-Regular.ttf'],
  strap: ['Epunda Slab MYMU 640', 'EpundaSlab-Bold.ttf'],
  label: ['Epunda Slab MYMU 470', 'EpundaSlab-Regular.ttf'],
} as const

export type Card = { label: string; title: string; headline?: string; dek?: string; photo?: HubImage | null }
export function storyCard(story: Story, title: string, label = 'The Edition / ' + desks[story.item.subsector].label): Card {
  return { label, title, headline: story.item.headline, dek: story.item.dek, photo: story.art || story.portrait }
}

function lettering(value: string, face: keyof typeof faces, size: number, width: number) {
  const [family, file] = faces[face]
  // The headline is set in capitals here, as the page sets it by CSS; the words themselves are never changed.
  const text = (face === 'headline' ? value.toUpperCase() : value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  return sharp({ text: {
    text: '<span foreground="' + ink + '">' + text + '</span>',
    font: family + ' ' + size, fontfile: path.join(fontDir, file),
    // Capitals need no room for tails, so the lines of a headline are drawn close, like a bill.
    dpi: 72, rgba: true, ...(width ? { width, wrap: 'word' as const } : {}), spacing: face === 'headline' ? -Math.round(size * 0.42) : 0,
  } }).png().toBuffer({ resolveWithObject: true })
}

/** The most a title may take of the card, from the top of its first capital to the foot of its last line. */
const ROOM = 340
const POSTER = { wide: { width: 1116, target: 320, gap: 20, maxCap: 250 }, beside: { width: 556, target: 320, gap: 14, maxCap: 130 } } satisfies Record<string, BillSetting>

/** The headline as the site sets it: each line drawn on its own at the size that fills the measure. Null when it is too
 *  long to stand as a bill; the caller then lets it wrap. */
async function poster(text: string, set: BillSetting): Promise<OverlayOptions[] | null> {
  if (text.length > 120 || text.trim().split(/\s+/).length > 22) return null
  const lines = billLines(text, set), gap = billGap(lines, set)
  const layers: OverlayOptions[] = []
  let top = 0
  for (const line of lines) {
    const size = billSize(line, set)
    // Drawn at three times the size and brought down to its exact width, because the renderer rounds each letter's
    // place to a whole pixel. Cut to the ink, so the first letter stands on the edge; an accent is allowed for.
    const drawn = await lettering(line.text, 'headline', Math.round(size * 300) / 100, 0)
    const letters = await sharp(drawn.data).trim({ background: '#00000000', threshold: 1 }).png().toBuffer()
    const cut = await sharp(letters).resize({ width: Math.round(line.w * size) }).png().toBuffer({ resolveWithObject: true })
    layers.push({ input: cut.data, left: 42, top: 194 + Math.round(top - billReach(line, set).above) })
    top += size * CAP + gap
  }
  return top - gap <= ROOM ? layers : null
}

async function fittedTitle(card: Card, width: number, set: BillSetting): Promise<OverlayOptions[]> {
  for (const text of new Set([card.headline, card.dek, card.title])) {
    if (!text?.trim() || text.length > 1400) continue
    // The breaks that best fill the room come first; a headline they stack too tall for the card takes fewer lines.
    for (const share of [1, 0.85, 0.7]) {
      const bill = await poster(text, { ...set, target: set.target * share })
      if (bill) return bill
    }
    for (const size of [104, 96, 88, 80, 72, 64, 56, 50, 44]) {
      const line = await lettering(text, 'headline', size, width)
      if (line.info.height <= 330 && line.info.width <= width) return [{ input: line.data, left: 42, top: 196 }]
    }
  }
  throw Error('Share card needs a page title that fits')
}

async function photoLayers(photo?: HubImage | null): Promise<OverlayOptions[]> {
  if (!photo) return []
  try {
    let bytes: Buffer
    if (/^\/hub\/(?:people\/)?[\w-]+\.jpg$/.test(photo.url)) {
      bytes = await readFile(path.join(publicDir, photo.url))
    } else {
      const url = new URL(photo.url)
      if (url.origin !== 'https://upload.wikimedia.org' || url.username || url.password ||
          !url.pathname.startsWith('/wikipedia/commons/') || !photo.credit) return []
      const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(4500) })
      if (!response.ok) return []
      bytes = Buffer.from(await response.arrayBuffer())
    }
    const image = await sharp(bytes).rotate().resize(560, 526, { fit: 'cover' }).png().toBuffer()
    const layers: OverlayOptions[] = [{ input: image, left: 640, top: 104 }]
    if (photo.credit) {
      const credit = await lettering(photo.credit, 'label', 15, 528)
      if (credit.info.height > 100 || credit.info.width > 528) return []
      layers.push({
        input: { create: { width: 560, height: credit.info.height + 16, channels: 4, background: butter } },
        left: 640, top: 630 - credit.info.height - 16,
      }, { input: credit.data, left: 654, top: 622 - credit.info.height })
    }
    return layers
  } catch {
    // A missing or unreadable photograph still leaves a complete typographic card.
    return []
  }
}

export async function shareCard(card: Card | null, ttl = 900) {
  // With no published edition, the card still says what the site is, rather than showing the wordmark alone.
  card ??= { label: 'The Edition', title: 'AI news for the creative industries, every morning.' }
  const [logo, photo, motto] = await Promise.all([
    sharp(path.join(publicDir, 'hub', 'wordmark-on-colour.svg'), { density: 144 }).resize(417).png().toBuffer(),
    photoLayers(card?.photo),
    lettering(strapline, 'strap', card ? 29 : 48, card ? 579 : 1100),
  ])
  const layers: OverlayOptions[] = [
    { input: logo, left: 42, top: 27 },
    { input: { create: { width: 1200, height: 3, channels: 4, background: ink } }, left: 0, top: 101 },
    ...photo,
  ]
  if (card) {
    const width = photo.length ? 556 : 1100
    const [label, title] = await Promise.all([
      lettering(card.label, 'label', 24, width),
      fittedTitle(card, width, photo.length ? POSTER.beside : POSTER.wide),
    ])
    layers.push({ input: label.data, left: 42, top: 142 }, ...title)
  }
  layers.push({ input: motto.data, left: 42, top: 590 - motto.info.height })
  const png = await sharp({ create: { width: 1200, height: 630, channels: 3, background: butter } })
    .composite(layers).png().toBuffer()
  return new Response(new Uint8Array(png), { headers: {
    'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=' + ttl,
  } })
}
