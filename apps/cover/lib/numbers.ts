// The measured numbers: what the site may say about a series someone else counts.
//
// The AI observatory reads each publisher's own figures every day, and content-engine serves the ones named in its
// config/hub-numbers.json (lib/number-pages.ts reads that). The words are here, in content/numbers.json, and every
// figure in them is put in by code, so no sentence can hold a number that has gone stale. Three rules keep a page
// honest: it always names its source, it says what the number leaves out, and it never says why a number moved.
// Pure, so it is tested without a network (tests/numbers.test.ts).
import data from '../content/numbers.json'
import type { Edition } from './companies'
import { fullDate, storyPath } from './desks'
import type { Sector } from './hub'
import { roughly, written, type Unit } from './number-format'

export const COPY = data.copy
/** Fewer than this many dates is not yet a movement anybody can read. */
export const MIN_POINTS = 20
type Definition = {
  slug: string; question: string; name: string; unit: Unit; every?: 'fortnight'; average?: number
  lines: { key: string; label: string }[]
  says: string; counts: string; leaves: string; terms: string
  rooms: Sector[]; companies?: string[]; stories?: keyof typeof data.words
  /** The source keeps the records and does not publish this count: it was counted from them. */
  from?: boolean
  /** The source reworded its question before this day, so a figure from before it answers another wording. */
  reworded?: string
}
export const DEFINITIONS = data.numbers as Definition[]

export type Series = { key: string; producer: string; url: string; points: [day: string, value: number][] }
export type Line = { label: string; values: number[]; /** The headline value and the same a year earlier. */ now: number; was: number | null }
export type Measured = Omit<Definition, 'lines'> & { producer: string; url: string; days: string[]; lines: Line[]; /** The day a year earlier. */ then: string | null }

export const numberPath = (slug: string) => '/numbers/' + slug
export const numberPage = (path: string) => path === '/numbers' || DEFINITIONS.some(d => path === numberPath(d.slug))

const obj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x)
const DAY = /^\d{4}-\d{2}-\d{2}$/
/** The feed's answer, or a throw. One broken series is left out by itself and never takes the others with it. */
export function parseNumbers(raw: unknown): Series[] {
  if (!obj(raw) || raw.ok !== true || raw.version !== 1 || !Array.isArray(raw.series)) throw new Error('Unexpected numbers')
  const out = raw.series.flatMap((s): Series[] => {
    if (!obj(s) || typeof s.key !== 'string' || typeof s.producer !== 'string' || !s.producer.trim() || typeof s.url !== 'string' || !s.url.startsWith('https://') || !Array.isArray(s.points)) return []
    const points = s.points as [string, number][]
    const good = points.every((p, i) => Array.isArray(p) && typeof p[0] === 'string' && DAY.test(p[0]) && Number.isFinite(Date.parse(p[0])) && typeof p[1] === 'number' && Number.isFinite(p[1]) && p[1] >= 0 && (!i || p[0] > points[i - 1][0]))
    return good && points.length ? [{ key: s.key, producer: s.producer, url: s.url, points }] : []
  })
  if (!out.length) throw new Error('No numbers')
  return out
}

const WEEK_MS = 7 * 86_400_000
/** The headline value ending at a date: that date's figure, or the average of the last few for a count that jumps. */
const ending = (values: number[], at: number, average?: number) =>
  !average ? values[at] : at + 1 < average ? null : roughly(values.slice(at + 1 - average, at + 1).reduce((a, b) => a + b, 0) / average)
/** The date nearest to 52 weeks before the last one, if there is one within ten days of it. */
function yearBefore(days: string[]) {
  const aim = Date.parse(days[days.length - 1]) - 52 * WEEK_MS
  const at = days.reduce((best, d, i) => Math.abs(Date.parse(d) - aim) < Math.abs(Date.parse(days[best]) - aim) ? i : best, 0)
  return Math.abs(Date.parse(days[at]) - aim) <= 10 * 86_400_000 ? at : null
}

/** Every number whose lines are all there, in the order of content/numbers.json. Lines are cut to the dates they share,
 *  so two figures side by side are always from the same day. */
export function measured(series: Series[], today: string): Measured[] {
  const by = new Map(series.map(s => [s.key, s]))
  return DEFINITIONS.flatMap((d): Measured[] => {
    const found = d.lines.map(l => by.get(l.key))
    if (found.some(s => !s)) return []
    const maps = found.map(s => new Map(s!.points)), days = [...maps[0].keys()].filter(day => day <= today && maps.every(m => m.has(day)))
    if (days.length < MIN_POINTS) return []
    const before = yearBefore(days)
    return [{
      ...d, producer: found[0]!.producer, url: found[0]!.url, days, then: before === null ? null : days[before],
      lines: d.lines.map((l, i) => {
        const values = days.map(day => maps[i].get(day)!)
        return { label: l.label, values, now: ending(values, values.length - 1, d.average)!, was: before === null ? null : ending(values, before, d.average) }
      }),
    }]
  })
}

/** The number in a sentence. */
export const says = (n: Measured) => n.says.replace(/\{(\d)\}/g, (_, i) => written(n.lines[Number(i)].now, n.unit))
/** What it was a year earlier, or nothing when the figures do not go back that far. */
export function yearAgo(n: Measured): string | null {
  const was = n.lines.map(l => l.was === null ? null : written(l.was, n.unit))
  if (was.some(w => w === null)) return null
  const about = n.average ? 'about ' : '', year = 'A year earlier' + (n.reworded && n.then! < n.reworded ? ', ' + COPY.reworded : '') + ' it was '
  if (was.length === 1) return written(n.lines[0].now, n.unit) === was[0] ? year + 'the same.' : year + about + was[0] + '.'
  return year + about + was[0] + ' and ' + about + was[1] + '.'
}
/** The day of the newest figure. */
export const newest = (n: Measured) => n.days[n.days.length - 1]
export const sourced = (n: Pick<Definition, 'from'>) => n.from ? COPY.from : COPY.by
/** The line under a number wherever it stands away from its own page: its source and its date. Beside news about AI a
 *  fall in job adverts looks like AI's doing, so those say here too that nobody has counted that. */
export const counted = (n: Measured) => sourced(n) + ' ' + n.producer + ', ' + (n.unit === 'count' ? 'week of ' : '') + fullDate(newest(n)) + '.' + (n.unit === 'index' ? ' ' + COPY.why : '')

/** The numbers that belong beside an industry's stories, or beside a company. */
export const forRoom = (all: Measured[] | null, room: Sector) => (all ?? []).filter(n => n.rooms.includes(room))
export const forCompany = (all: Measured[] | null, slug: string) => (all ?? []).filter(n => n.companies?.includes(slug))

export type NumberStory = { id: string; day: string; href: string; headline: string; dek: string; source: string; url: string }
const MOST = 6
/** The newest stories that use the number's words in their headline or summary, from its own industries when it has any,
 *  so a reader can always see why a story is there. One story alone is not a list. Editions arrive newest first. */
export function storiesFor(n: Pick<Definition, 'stories' | 'rooms'>, editions: Edition[]): NumberStory[] {
  if (!n.stories) return []
  const words: { find: string; /** A name that uses one of the words. */ but?: string } = data.words[n.stories]
  const find = new RegExp(words.find, 'i'), seen = new Set<string>(), out: NumberStory[] = []
  for (const e of editions) for (const s of e.items) {
    if (seen.has(s.id)) continue
    seen.add(s.id)
    if ((n.rooms.length && !n.rooms.includes(s.subsector)) || !find.test((s.headline + ' ' + s.dek).replaceAll(words.but ?? '\0', ''))) continue
    out.push({ id: s.id, day: s.date, href: storyPath(e.edition_date, s.id), headline: s.headline, dek: s.dek, source: s.source, url: s.url })
  }
  return out.length < 2 ? [] : out.sort((a, b) => b.day.localeCompare(a.day)).slice(0, MOST)
}
export const storiesTitle = (n: Pick<Definition, 'stories'>) => n.stories ? data.words[n.stories].title : ''
