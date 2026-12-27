import fixture from '../content/edition-snapshot.json'
import { pieceId, type Post } from './rss'
import { articles } from './articles'
import { https, isEditionDate, isTimestamp, londonDay } from './publication-data'
export { https, isEditionDate } from './publication-data'

export const keys = ['music', 'film_tv', 'gaming', 'sport', 'publishing_media', 'art_design'] as const
export type Sector = (typeof keys)[number]
export type Desk = 'all' | Sector
export type HubImage = {
  kind: 'generated' | 'company' | 'person'
  url: string
  credit?: string
  file_page?: string
  name?: string
  role?: string
}
export type Item = {
  id: string
  subsector: Sector
  date: string
  source: string
  url: string
  headline: string
  series?: string
  dek: string
  why: string
  companies: string[]
  tickers: string[]
  coverage: number
  image: HubImage | null
  /** One open question to sit with, written by content-engine's writer, never by a judge. */
  question?: string
  /** The curation lenses this story cleared: an idea, another angle, a question. */
  lenses?: Lens[]
  /** The curation judges' mean lens score, 0 to 10. Higher leads. */
  curation?: number
  /** What people are saying about it: public comments content-engine sourced and gated, quoted word for word. */
  voices?: Voice[]
}
/** One public comment, quoted word for word with who said it and where. */
export type Voice = { text: string; author: string; platform: 'youtube' | 'reddit'; likes?: number; url: string }
export const lensKeys = ['idea', 'angle', 'question'] as const
export type Lens = (typeof lensKeys)[number]
export type Index = { day_pct: number | null; month_pct: number | null; series: number[] }
export type Room = { key: Sector; label: string; line: string; story_count: number; index: Index }
export type Stock = Omit<Index, 'series'> & {
  name: string
  subsector: Sector
  price: number | null
  currency: string | null
  spark: number[]
  /** The day of each point on the line. */
  spark_dates?: string[]
  /** The price could not be read for this edition. */
  missing?: boolean
}
export type Piece = Post & { series?: string }
/** One trend lane above the sectors (content-engine config/hub-sources.json trends): its checked stories and, when
 *  they share a direction, what is moving and why, written only from those stories and checked against them. */
export type TrendStory = { id: string; date: string; source: string; url: string; headline: string; dek: string; why: string }
export type Trend = { key: string; label: string; line: string; moving: string | null; why: string | null; items: TrendStory[] }
export type Snapshot = {
  ok: true
  version: 1
  edition_date: string
  generated_at: string
  subsectors: Room[]
  items: Item[]
  ticker: {
    as_of: string | null
    source?: string
    index: Index & { name: string }
    stocks: Record<string, Stock>
  }
  attention: { name: string; wiki_title: string; views_today: number; avg_30d: number; spiking: boolean }[]
  pieces: Piece[]
  trends: Trend[]
  /** A question to sit with for each of the publication's own pieces, keyed by pieceKey(link) (content-engine pieceQuestions.ts). */
  piece_questions: Record<string, string>
  /** What people are saying about each of the publication's own pieces, keyed by pieceKey(link). */
  piece_voices: Record<string, Voice[]>
  /** What this week means for you: one card per industry (content-engine weekCards.ts). */
  week_cards: WeekCard[]
}

export type WeekCard = { subsector: Sector; story_id: string; date: string; headline: string; change: string; you: string; source: string; url: string }

/** The edition's weekly cards, each in a known industry, beginning "If you", with an https source, once per industry. */
export function weekCards(x: unknown): WeekCard[] {
  if (!Array.isArray(x)) return []
  const seen = new Set<string>()
  const out: WeekCard[] = []
  for (const c of x) {
    if (!c || typeof c !== 'object') continue
    const r = c as Record<string, unknown>
    const text = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : '')
    const sector = text(r.subsector)
    if (!(keys as readonly string[]).includes(sector) || seen.has(sector)) continue
    const change = text(r.change), you = text(r.you), url = text(r.url), date = text(r.date)
    if (!change || change.length > 260 || !you.startsWith('If you ') || you.length > 260 || !https(url) || !isEditionDate(date)) continue
    seen.add(sector)
    out.push({ subsector: sector as Sector, story_id: text(r.story_id), date, headline: text(r.headline), change, you, source: text(r.source) || 'Source', url })
  }
  return out
}

const obj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x)
const string = (x: unknown): x is string => typeof x === 'string' && x.trim().length > 0
const num = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x)
const optionalNum = (x: unknown) => x === null || num(x)
const sector = (x: unknown): x is Sector => keys.includes(x as Sector)
const series = (x: unknown) => Array.isArray(x) && x.every(num)
const strings = (x: unknown) => Array.isArray(x) && x.every(string)
const index = (x: unknown) => obj(x) && optionalNum(x.day_pct) && optionalNum(x.month_pct) && series(x.series)
const media = (x: unknown) => https(x) || (string(x) && /^\/hub\/(?:people\/)?[\w-]+\.jpg$/.test(x))
function validDay(value: unknown) {
  return string(value) && isEditionDate(value.length === 7 ? value + '-01' : value)
}
function image(x: unknown): HubImage | null {
  if (!obj(x) || !media(x.url) || !['person', 'generated', 'company'].includes(String(x.kind))) return null
  if (x.kind === 'person' && !(string(x.credit) && https(x.file_page))) return null
  return {
    kind: x.kind as HubImage['kind'],
    url: String(x.url),
    credit: string(x.credit) ? x.credit : undefined,
    file_page: https(x.file_page) ? x.file_page : undefined,
    name: string(x.name) ? x.name : undefined,
    role: string(x.role) ? x.role : undefined,
  }
}

function item(x: unknown): Item {
  if (
    !obj(x) ||
    !sector(x.subsector) ||
    ![x.id, x.source, x.headline, x.dek, x.why].every(string) ||
    !validDay(x.date) ||
    !https(x.url) ||
    !strings(x.companies) ||
    !strings(x.tickers) ||
    !Number.isInteger(x.coverage) ||
    Number(x.coverage) < 1
  )
    throw Error('Invalid story')
  const lenses = Array.isArray(x.lenses) ? lensKeys.filter((k) => (x.lenses as unknown[]).includes(k)) : []
  return {
    ...x,
    // English only (Krish, 2026-12-04): an outlet named in another script shows as its web address instead.
    source: latin(x.source as string) ? x.source : new URL(x.url as string).hostname.replace(/^www\./, ''),
    series: string(x.series) ? x.series : undefined,
    image: image(x.image),
    question: string(x.question) && x.question.trim().endsWith('?') && x.question.length <= 200 ? x.question.trim() : undefined,
    lenses: lenses.length ? lenses : undefined,
    curation: num(x.curation) && x.curation >= 0 && x.curation <= 10 ? x.curation : undefined,
    voices: voices(x.voices),
  } as Item
}

function piece(x: unknown): Piece[] {
  if (!obj(x)) return []
  const link = x.link ?? x.article_url ?? x.url,
    title = x.title ?? x.article_title,
    date = x.date ?? x.published_at ?? x.post_date
  if (!https(link) || !string(title) || !string(date) || !Number.isFinite(Date.parse(date))) return []
  return [
    {
      link,
      title: title.trim(),
      date,
      blurb: String(x.blurb ?? ''),
      image: media(x.image) ? String(x.image) : undefined,
      series: string(x.series) ? x.series : undefined,
      seconds: num(x.seconds) ? x.seconds : undefined,
      ...(pieceId(x.piece_id) ? { piece_id: pieceId(x.piece_id) } : {}),
      video:
        obj(x.video) && https(x.video.url) ? { url: x.video.url, id: String(x.video.id ?? '') } : undefined,
    },
  ]
}

/** The edition's trend lanes, read leniently: a lane or story that is not well formed is left out, never the edition. */
export function trends(raw: unknown, through?: string): Trend[] {
  if (!Array.isArray(raw)) return []
  const out: Trend[] = []
  for (const t of raw) {
    if (!obj(t) || !string(t.key) || !string(t.label) || out.some((o) => o.key === t.key)) continue
    const seen = new Set<string>()
    const items = (Array.isArray(t.items) ? t.items : [])
      .filter((i): i is Record<string, unknown> => obj(i) && [i.id, i.source, i.headline, i.dek, i.why].every(string) && isEditionDate(i.date) && (!through || i.date <= through) && https(i.url))
      .filter(i => {
        const id = String(i.id)
        if (seen.has(id)) return false
        seen.add(id)
        return true
      })
      .slice(0, 3)
      .map((i) => ({ id: String(i.id), date: String(i.date), source: String(i.source), url: String(i.url), headline: String(i.headline), dek: String(i.dek), why: String(i.why) }))
    const line = items.length && string(t.moving) && string(t.why) ? { moving: t.moving, why: t.why } : null
    out.push({ key: t.key, label: t.label, line: typeof t.line === 'string' ? t.line : '', moving: line?.moving ?? null, why: line?.why ?? null, items })
  }
  return out
}

/** The big tech moves lane (content-engine config/hub-sources.json radar_lane; Ruling, Krish, 2026-12-17: big tech
 *  moves also appear on the daily hub as headlines linking their official source). Its stories are the AI observatory's
 *  radar, primary sources only, each the source's own title and words: the site prints the headline, who published it
 *  and when, linked to that page, and nothing a model wrote. Null when the edition has no such lane. */
export const BIG_MOVES = 'big_tech'
export function bigMoves(snapshot: Pick<Snapshot, 'trends'>): Trend | null {
  const lane = snapshot.trends.find((t) => t.key === BIG_MOVES)
  if (!lane?.items.length) return null
  // A radar extract may end mid-sentence or be a raw change list. Keep
  // the official headline, date and link without implying a complete quote.
  const items = lane.items.map(item => {
    const text = item.dek.trim()
    const partial = /(?:\.{3}|…)$/.test(text) || /^New:.*\bRemoved:/is.test(text)
    return partial || text === item.headline.trim() ? { ...item, dek: '' } : item
  })
  return { ...lane, items }
}

/** A piece's own address as content-engine keys it: origin and path, lower case, no query or trailing slash. */
export function pieceKey(url: string) {
  try {
    const u = new URL(url)
    return (u.origin + u.pathname).replace(/\/+$/, '').toLowerCase()
  } catch {
    return ''
  }
}
/** The most quotes a story shows, and the fewest worth showing: one comment alone is an anecdote, not a room. */
export const VOICES_MAX = 5, VOICES_MIN = 2
/** Public comments, read leniently: a malformed one is left out, never the story. Fewer than two shows none. */
/** Mostly Latin script, or no letters at all: the English-only rule's first test (Krish, 2026-12-04). */
export function latin(text: string): boolean {
  const letters = text.match(/\p{L}/gu) || []
  return !letters.length || letters.filter((l) => /\p{Script=Latin}/u.test(l)).length / letters.length >= 0.9
}

export function voices(x: unknown): Voice[] | undefined {
  if (!Array.isArray(x)) return undefined
  const seen = new Set<string>()
  const out = x.flatMap((v): Voice[] => {
    if (!obj(v) || !string(v.text) || !string(v.author) || !https(v.url) || !['youtube', 'reddit'].includes(String(v.platform))) return []
    const text = v.text.replace(/\s+/g, ' ').trim(), author = v.author.replace(/^@/, '').trim()
    if (!text || text.length > 400 || !author || author.length > 60) return []
    // English only, one quote a person (Krish, 2026-12-04; the first live quotes were Korean).
    if (!latin(text) || !latin(author) || seen.has(author.toLowerCase())) return []
    seen.add(author.toLowerCase())
    return [{ text, author, platform: v.platform as Voice['platform'], url: v.url,
      ...(num(v.likes) && Number.isInteger(v.likes) && v.likes >= 0 ? { likes: v.likes } : {}) }]
  }).slice(0, VOICES_MAX)
  return out.length >= VOICES_MIN ? out : undefined
}
function pieceVoices(x: unknown): Record<string, Voice[]> {
  if (!obj(x)) return {}
  return Object.fromEntries(Object.entries(x).flatMap(([k, v]) => { const q = https(k) ? voices(v) : undefined; return q ? [[k, q]] : [] }))
}

function pieceQuestions(x: unknown): Record<string, string> {
  if (!obj(x)) return {}
  return Object.fromEntries(Object.entries(x).filter(([k, v]) => https(k) && typeof v === 'string' && v.length <= 200 && v.trim().endsWith('?')) as [string, string][])
}

export function parseSnapshot(raw: unknown): Snapshot {
  if (
    !obj(raw) ||
    raw.ok !== true ||
    raw.version !== 1 ||
    !string(raw.edition_date) ||
    !/^\d{4}-\d{2}-\d{2}$/.test(raw.edition_date) ||
    !validDay(raw.edition_date) ||
    !isTimestamp(raw.generated_at) ||
    !Array.isArray(raw.items) ||
    !raw.items.length ||
    !Array.isArray(raw.subsectors) ||
    !Array.isArray(raw.attention) ||
    !Array.isArray(raw.pieces)
  )
    throw Error('Invalid edition')
  const items = raw.items.map(item)
  if (new Set(items.map((n) => n.id)).size !== items.length) throw Error('Duplicate story')
  const edition = raw.edition_date
  if (items.some(n => n.date > edition)) throw Error('Story dates cannot follow the edition')
  const rooms = raw.subsectors
  if (
    rooms.length !== keys.length ||
    !keys.every((k) =>
      rooms.some(
        (r) =>
          obj(r) &&
          r.key === k &&
          string(r.label) &&
          typeof r.line === 'string' &&
          Number.isInteger(r.story_count) &&
          r.story_count === items.filter(n => n.subsector === k).length &&
          index(r.index),
      ),
    )
  )
    throw Error('Invalid rooms')
  const t = raw.ticker
  if (
    !obj(t) ||
    !(t.as_of === null || string(t.as_of)) ||
    !obj(t.index) ||
    !string(t.index.name) ||
    !index(t.index) ||
    !obj(t.stocks) ||
    !Object.values(t.stocks).every(
      (s) =>
        obj(s) &&
        sector(s.subsector) &&
        string(s.name) &&
        (s.currency === null || string(s.currency)) &&
        optionalNum(s.price) &&
        optionalNum(s.day_pct) &&
        optionalNum(s.month_pct) &&
        series(s.spark),
    )
  )
    throw Error('Invalid ticker')
  const attention = raw.attention.filter(
    (a) =>
      obj(a) &&
      string(a.name) &&
      string(a.wiki_title) &&
      num(a.views_today) &&
      num(a.avg_30d) &&
      typeof a.spiking === 'boolean',
  )
  return {
    ok: true,
    version: 1,
    edition_date: raw.edition_date,
    generated_at: raw.generated_at,
    subsectors: rooms as Room[],
    items,
    ticker: t as Snapshot['ticker'],
    attention,
    pieces: articles(raw.pieces.flatMap(piece), edition),
    trends: trends(raw.trends, edition),
    piece_questions: pieceQuestions(raw.piece_questions),
    piece_voices: pieceVoices(raw.piece_voices),
    week_cards: weekCards(raw.week_cards).filter(c => c.date <= edition),
  }
}

export async function loadEdition(read: () => Promise<unknown> = readHub, backup: unknown = fixture) {
  try {
    const snapshot = parseSnapshot(await read())
    if (snapshot.edition_date > londonDay() || Date.parse(snapshot.generated_at) > Date.now()) throw Error('Future issue')
    return { snapshot, isFixture: false }
  } catch {
    return { snapshot: parseSnapshot(backup), isFixture: true }
  } // If both fail, ISR retains the last successful page.
}
export async function readHub(params: Record<string, string> = {}, revalidate = 900) {
  const url = new URL(hub())
  for (const [name, value] of Object.entries(params)) url.searchParams.set(name, value)
  return ask(url, revalidate, 1600)
}
/** What is served beside the editions: the measured numbers, who the headlines name and what tools cost. No reader waits
 *  for them, so a slow answer is given longer. */
export const readBeside = (what: 'numbers' | 'headlines' | 'tools', revalidate = 900) => ask(new URL(what, hub()), revalidate, 5000)
export const readNumbers = (revalidate = 900) => readBeside('numbers', revalidate)
const hub = () => process.env.HUB_URL || 'https://content-engine-flame-nu.vercel.app/api/hub/today'
async function ask(url: URL, revalidate: number, patience: number) {
  // Two bounded GETs on transient failure. A definitive 404, a rate limit
  // or a malformed payload is never retried as if it were a network hiccup.
  // The time limit runs until the last word has arrived, so an answer that starts
  // and then stalls is a failure like any other. A build asks for every page at
  // once and keeps no reader waiting, so there a slow answer is given longer.
  const limit = process.env.NEXT_PHASE === 'phase-production-build' ? 10_000 : patience
  for (let attempt = 0; attempt < 2; attempt++) {
    let res, body = ''
    try {
      res = await fetch(url, { next: { revalidate }, signal: AbortSignal.timeout(limit) })
      if (res.ok) body = await res.text()
    } catch {
      if (attempt) throw Error('Hub connection failed')
      res = undefined
    }
    if (res?.status === 404) return null
    if (res?.ok) return JSON.parse(body)
    if (res && res.status < 500) break
    if (!attempt) await new Promise(resolve => setTimeout(resolve, 150))
  }
  throw Error('Hub unavailable')
}
