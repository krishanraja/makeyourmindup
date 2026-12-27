// The pictures the site draws from what it already reads: who the AI headlines name, what AI tools cost, and how the big
// creative companies' shares moved. content-engine counts and serves the first two (its config/hub-headlines.json and
// config/hub-tools.json); the shares arrive with every edition. The words are in content/pictures.json, and every figure
// in them is put in by code. Pure, so it is tested without a network (tests/pictures.test.ts); lib/picture-pages.ts reads.
import copy from '../content/pictures.json'
import type { Edition } from './companies'
import { storyPath } from './desks'
import { keys, type Sector, type Snapshot } from './hub'

export const COPY = copy
export const HEADLINES_PATH = '/numbers/ai-headlines', TOOLS_PATH = '/numbers/ai-tool-prices', SHARES_PATH = '/creative-24'
/** Whether a path is one of the pictures' own pages, for its Markdown copy. */
export const picturePage = (path: string) => path === HEADLINES_PATH || path === TOOLS_PATH
const obj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x)
const DAY = /^\d{4}-\d{2}-\d{2}$/
const text = (x: unknown): x is string => typeof x === 'string' && !!x.trim()
const count = (x: unknown): x is number => Number.isInteger(x) && (x as number) >= 0
const link = (x: unknown): x is string => typeof x === 'string' && x.startsWith('https://')
const room = (x: unknown): x is Sector => (keys as readonly unknown[]).includes(x)

/* Who the AI headlines name. */
export type Headline = { title: string; outlet: string; url: string; day: string; room: Sector }
export type Named = { key: string; name: string; total: number; rooms: Partial<Record<Sector, number>>; daily: number[]; headlines: Headline[] }
export type Headlines = { days: string[]; read: number; names: Named[] }

/** The feed's answer, or a throw. One broken name is left out by itself. */
export function parseHeadlines(raw: unknown): Headlines {
  if (!obj(raw) || raw.ok !== true || raw.version !== 1 || !Array.isArray(raw.days) || !count(raw.read) || !Array.isArray(raw.names)) throw new Error('Unexpected headlines')
  const days = raw.days as string[]
  if (days.length < 7 || !days.every((d, i) => typeof d === 'string' && DAY.test(d) && (!i || d > days[i - 1]))) throw new Error('Unexpected headlines')
  const names = raw.names.flatMap((n): Named[] => {
    if (!obj(n) || !text(n.key) || !text(n.name) || !count(n.total) || !n.total || !obj(n.rooms) || !Array.isArray(n.daily) || n.daily.length !== days.length || !n.daily.every(count) || !Array.isArray(n.headlines)) return []
    const headlines = n.headlines.filter((h): h is Headline => obj(h) && text(h.title) && text(h.outlet) && link(h.url) && days.includes(h.day as string) && room(h.room))
      // The words are the paper's own. Only its long dash is set the way this site sets one.
      .map(h => ({ ...h, title: h.title.replace(/\s*\u2014\s*/g, ' \u2013 ') }))
    const rooms = Object.fromEntries(Object.entries(n.rooms).filter(([k, v]) => room(k) && count(v)))
    return [{ key: n.key, name: n.name, total: n.total, rooms, daily: n.daily as number[], headlines }]
  }).sort((a, b) => b.total - a.total || a.name.localeCompare(b.name))
  if (names.length < 5) throw new Error('No headlines')
  return { days, read: raw.read, names }
}
/** The names in one industry's headlines, or in all of them, most first. A name seen once is not yet a pattern. */
export const namedIn = (all: Pick<Headlines, 'names'>, of: Sector | 'all', most: number) =>
  all.names.map(n => ({ ...n, n: of === 'all' ? n.total : n.rooms[of] ?? 0 })).filter(n => n.n > 1)
    .sort((a, b) => b.n - a.n || a.name.localeCompare(b.name)).slice(0, most)
/** The day most headlines named it, and what the headlines said that day. */
export function busiest(n: Pick<Named, 'daily' | 'headlines'>, days: string[]) {
  const top = Math.max(...n.daily), at = n.daily.indexOf(top)
  return { at, day: days[at], n: top, headlines: n.headlines.filter(h => h.day === days[at]) }
}
/** Every day between the first and the last, so a day nothing was found leaves its gap. */
export function calendar(days: string[]): string[] {
  const out: string[] = [], end = Date.parse(days[days.length - 1])
  for (let t = Date.parse(days[0]); t <= end; t += 86_400_000) out.push(new Date(t).toISOString().slice(0, 10))
  return out
}
/** The days between the first and the last that nothing was counted on, in words: "11 to 14 December". Empty when there are none. */
export function uncounted(days: string[]): string {
  const say = (d: string, of: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-GB', { ...of, timeZone: 'UTC' }).format(new Date(d))
  const runs = calendar(days).filter(d => !days.includes(d)).reduce<string[][]>((all, d) => { const last = all[all.length - 1]; if (last && Date.parse(d) - Date.parse(last[last.length - 1]) === 86_400_000) last.push(d); else all.push([d]); return all }, [])
  return new Intl.ListFormat('en-GB').format(runs.map(r => { const a = r[0], b = r[r.length - 1], end = say(b, { day: 'numeric', month: 'long' }); return a === b ? end : say(a, a.slice(0, 7) === b.slice(0, 7) ? { day: 'numeric' } : { day: 'numeric', month: 'long' }) + ' to ' + end }))
}
/** An industry's name as it stands inside a sentence. */
export const inWords = (label: string) => label.toLowerCase().replace(/\btv\b/, 'TV')
/** What a page needs of the headlines and no more: enough names for every industry's list to be whole. */
export function headlinesFor(all: Headlines, most: number, only?: Sector): Headlines {
  const kept = new Set((only ? [only] : ['all' as const, ...keys]).flatMap(of => namedIn(all, of, most).map(n => n.key)))
  return { ...all, names: all.names.filter(n => kept.has(n.key)).map(n => only ? { ...n, headlines: n.headlines.filter(h => h.room === only) } : n) }
}

/* What AI tools cost. */
export type Market = 'US' | 'GB'
export type Plan = { name: string; market: Market; currency: string; /** The price of one month. */ month: number; /** What is paid at once, when it is sold only by the year. */ year?: number; seen: string }
export type Job = keyof typeof copy.tools.jobs
export type Tool = { key: string; name: string; job: Job; url: string; plans: Plan[] }
export const JOBS = Object.keys(copy.tools.jobs) as Job[]
/** The job an industry's page puts first. */
export const TOOL_FOR: Record<Sector, Job> = { music: 'sound', film_tv: 'video', gaming: 'picture', sport: 'video', publishing_media: 'write', art_design: 'picture' }

export function parseTools(raw: unknown): Tool[] {
  if (!obj(raw) || raw.ok !== true || raw.version !== 1 || !Array.isArray(raw.tools)) throw new Error('Unexpected tools')
  const tools = raw.tools.flatMap((t): Tool[] => {
    if (!obj(t) || !text(t.key) || !text(t.name) || !JOBS.includes(t.job as Job) || !link(t.url) || !Array.isArray(t.plans)) return []
    const plans = t.plans.filter((p): p is Plan => obj(p) && text(p.name) && (p.market === 'US' || p.market === 'GB') && typeof p.currency === 'string' && /^[A-Z]{3}$/.test(p.currency)
      && typeof p.month === 'number' && p.month > 0 && (p.year === undefined || (typeof p.year === 'number' && p.year > 0)) && typeof p.seen === 'string' && DAY.test(p.seen))
    return plans.length ? [{ key: t.key, name: t.name, job: t.job as Job, url: t.url, plans }] : []
  })
  if (tools.length < 4) throw new Error('No tools')
  return tools
}
/** The tools sold in a market, each with its plans there, cheapest first. */
export const soldIn = (tools: Tool[], market: Market): Tool[] =>
  tools.map(t => ({ ...t, plans: t.plans.filter(p => p.market === market).sort((a, b) => a.month - b.month) })).filter(t => t.plans.length)
/** One tool for each job, the first on the list, so the bill opens as a real one. */
export const starter = (tools: Tool[]) => JOBS.flatMap(job => tools.find(t => t.job === job)?.key ?? [])
/** The bill in each currency on it: some makers charge dollars everywhere, and no exchange rate is made up. */
export function bill(plans: Plan[]): { currency: string; month: number; year: number }[] {
  const by = new Map<string, { month: number; year: number }>()
  for (const p of plans) {
    const sum = by.get(p.currency) ?? { month: 0, year: 0 }
    by.set(p.currency, { month: sum.month + p.month, year: sum.year + (p.year ?? p.month * 12) })
  }
  return [...by].map(([currency, s]) => ({ currency, month: Math.round(s.month * 100) / 100, year: Math.round(s.year * 100) / 100 })).sort((a, b) => b.month - a.month)
}
/** A price as a price tag has it: $20, £8.50, $1,188. */
export const price = (amount: number, currency: string) => new Intl.NumberFormat('en-GB', {
  style: 'currency', currency, currencyDisplay: 'narrowSymbol', minimumFractionDigits: Number.isInteger(amount) ? 0 : 2, maximumFractionDigits: 2 }).format(amount)

/* How the big creative companies' shares moved. */
export type Pin = { day: string; headline: string; href: string }
export type Share = { key: string; name: string; room: Sector; month: number; line: number[]; days: string[]; pins: Pin[] }
export type Shares = { asOf: string; shares: Share[] }
/** Each listed company by the name a reader knows and the file its logo is kept under (content/logos.json). */
const LISTED: Record<string, [name: string, logo: string]> = {
  ADBE: ['Adobe', 'adobe'], CMCSA: ['Comcast', 'comcast'], CNK: ['Cinemark', 'cinemark'], DIS: ['Disney', 'disney'], DKNG: ['DraftKings', 'draftkings'], FIG: ['Figma', 'figma'],
  IMAX: ['IMAX', 'imax'], LYV: ['Live Nation', 'live-nation'], MANU: ['Manchester United', 'manchester-united'], NFLX: ['Netflix', 'netflix'], NTDOY: ['Nintendo', 'nintendo'], NWSA: ['News Corp', 'news-corp'],
  NYT: ['The New York Times', 'new-york-times'], RBLX: ['Roblox', 'roblox'], RSVR: ['Reservoir Media', 'reservoir'], SIRI: ['Sirius XM', 'sirius-xm'], SONY: ['Sony', 'sony'], SPOT: ['Spotify', 'spotify'],
  TKO: ['TKO', 'tko'], TTWO: ['Take-Two', 'take-two'], 'UBI.PA': ['Ubisoft', 'ubisoft'], 'UMG.AS': ['Universal Music', 'universal-music'], 'VIV.PA': ['Vivendi', 'vivendi'], WMG: ['Warner Music', 'warner-music'],
}
/** Each listed company with a month's movement and its line, with the stories in our editions that name it, on the day each was published. */
export function sharesOf(ticker: Snapshot['ticker'], editions: Edition[]): Shares | null {
  if (!ticker.as_of) return null
  const shares = Object.entries(ticker.stocks).flatMap(([symbol, s]): Share[] => {
    const known = LISTED[symbol], days = s.spark_dates ?? []
    if (!known || s.month_pct === null || s.missing || s.spark.length < 10 || days.length !== s.spark.length || !days.every((d, i) => DAY.test(d) && (!i || d > days[i - 1]))) return []
    // Editions arrive newest first, and a story carried forward is one story.
    const pins = new Map<string, Pin>()
    for (const e of editions) for (const x of e.items) if (x.tickers?.includes(symbol) && x.date >= days[0] && !pins.has(x.id)) pins.set(x.id, { day: x.date, headline: x.headline, href: storyPath(e.edition_date, x.id) })
    return [{ key: known[1], name: known[0], room: s.subsector, month: s.month_pct, line: s.spark, days, pins: [...pins.values()].sort((a, b) => b.day.localeCompare(a.day)).slice(0, 4) }]
  }).sort((a, b) => b.month - a.month)
  return shares.length ? { asOf: ticker.as_of, shares } : null
}
/** The headline over the shares: which way most of them went, counted. */
export function sharesTitle(shares: Share[]): string {
  const up = shares.filter(s => s.month > 0).length, down = shares.filter(s => s.month < 0).length, say = up === down ? COPY.shares.even : down > up ? COPY.shares.down : COPY.shares.up
  return say.replace(/\{n\}/g, String(Math.max(up, down))).replace('{of}', String(shares.length))
}
/** The one to open on: the biggest move among those our stories name, or the biggest move of all. */
export const mostMoved = (shares: Share[]) => {
  const told = shares.filter(s => s.pins.length), from = told.length ? told : shares
  return from.reduce((a, b) => Math.abs(b.month) > Math.abs(a.month) ? b : a)
}
/** A move with its sign said in full: +4.2%, −11%. */
export const moved = (pct: number) => (pct > 0 ? '+' : pct < 0 ? '−' : '') + Math.abs(pct).toFixed(Math.abs(pct) < 10 ? 1 : 0) + '%'

/** The figure a sentence turns on, exactly as printed: money, a share in a hundred, or a count in the thousands or more.
 *  Never one end of a range, never another country's dollar without its letter ("A$50 million"), and never a name that holds a number ("24K Magic"). Null when the sentence has none. */
export function figureIn(sentence: string): string | null {
  const found = sentence.match(/(?:US)?[$£€]\d[\d,]*(?:\.\d+)?(?:\s?(?:million|billion|trillion|bn|[mk]))?(?![\p{L}\d])|(?<![\p{L}\d.,$£€])\d{1,3}(?:,\d{3})+(?![\p{L}\d])|(?<![\p{L}\d.,])\d+(?:\.\d+)?(?:%|\s(?:million|billion|trillion)(?!\p{L}))/u)
  if (!found) return null
  const after = sentence.slice(found.index! + found[0].length), before = sentence.slice(0, found.index!)
  return /^\s?(?:to|or|[-–]|and)\s?[$£€]?\d/.test(after) || /\d%?\s?(?:million|billion)?(?:\s(?:to|or|and)\s|\s?[-–]\s?)$/.test(before) || /\p{L}$/u.test(before) ? null : found[0].replace(/\s/g, '\u00a0')
}
