import { unstable_cache } from 'next/cache'
import { createHash } from 'node:crypto'
import { cache } from 'react'
import { companies, trimmed, type Companies, type Edition } from './companies'
import { parseSnapshot, readHub } from './hub'
import type { Asks, Later } from './own-answers'
import { archiveDates } from './published'

/** How far back the company pages read: about six months of mornings. */
export const EDITIONS_READ = 180
const AT_ONCE = 8, HOUR = 3600, WEEK = 604_800, DAY_MS = 86_400_000

/** One edition from the feed, cut to what these pages use. Null when it is not there or no longer parses: waiting for it
 *  would hold every page hostage to one bad day. Any other failure throws, because a feed that did not answer says
 *  nothing about a story. */
async function edition(day: string): Promise<Edition | null> {
  const raw = await readHub({ date: day })
  try {
    const got = raw === null ? null : parseSnapshot(raw)
    return got?.edition_date === day ? trimmed(got) : null
  } catch { return null }
}
async function dates(): Promise<string[]> {
  const all = await archiveDates()
  if (!all?.length) throw new Error('The list of editions could not be read')
  return all.slice(0, EDITIONS_READ)
}
type Reader = { dates: typeof dates; edition: typeof edition }

/** Reads the editions, newest first. One that has suddenly lost many is a fault, not news. */
export async function readEditions(from: Reader = { dates, edition }): Promise<Edition[]> {
  const days = await from.dates(), out: Edition[] = []
  for (let i = 0; i < days.length; i += AT_ONCE) out.push(...(await Promise.all(days.slice(i, i + AT_ONCE).map(from.edition))).filter(e => e !== null))
  if (days.length - out.length > Math.max(1, days.length * 0.05)) throw new Error('Too many editions are missing')
  return out
}

// Each edition is kept on its own, because Next ignores every store inside another: kept as one answer, all of them were
// asked for again at every refresh. A past edition no longer changes, so it is asked for once a week, and a recent one
// or one that was missing once an hour. A read that fails is never kept, and the last good one is used in its place, so
// while the feed is down every page keeps its companies. What is kept outlives a build, so it is filed under the feed it
// came from; change the number when the shape of a kept edition changes.
const kept = <T>(name: string, read: (...of: string[]) => Promise<T>, revalidate: number) => unstable_cache(read, [name, '1', process.env.HUB_URL ?? ''], { revalidate })
const listed = kept('company-dates', dates, 900), recent = kept('company-edition-recent', edition as (...of: string[]) => Promise<Edition | null>, HOUR), past = kept('company-edition-past', edition as (...of: string[]) => Promise<Edition | null>, WEEK)
const store: Reader = {
  dates: listed,
  edition: async day => (Date.now() - Date.parse(day) > 3 * DAY_MS ? await past(day) : null) ?? recent(day),
}

// Joining them takes no network but some thought, so one server does it once for the same editions.
let joined: { of: string; all: Companies | null } | undefined
export function join(editions: Edition[]): Companies | null {
  const of = createHash('sha1').update(JSON.stringify(editions)).digest('hex')
  if (joined?.of !== of) joined = { of, all: companies(editions) }
  return joined.all
}

/** The past editions, newest first, for every page that looks back through them. */
export const pastEditions = cache(() => readEditions(store))

/** The companies so far, for every page that asks: the company pages, the six industry pages, the sitemap and llms.txt.
 *  Null only when there has never been a good read. */
export const companyPages = cache((): Promise<Companies | null> => pastEditions().then(join, () => null))

/** The questions of these stories, or none when the editions cannot be had in time. A page refreshes behind the one the
 *  reader is already looking at, so it can wait a little; each edition read is kept, so the next refresh waits for less. */
export async function asksOf(ids: string[], limitMs = 8000): Promise<Asks> {
  let timer: ReturnType<typeof setTimeout> | undefined
  const late = new Promise<null>(done => { timer = setTimeout(() => done(null), limitMs) })
  const all = await Promise.race([companyPages(), late])
  clearTimeout(timer)
  return Object.fromEntries(ids.flatMap(id => all?.asks[id] ? [[id, all.asks[id]]] : []))
}

/** For an earlier question, the newest story that comes back to it. The newest `most` of them, so the page stays small. */
export async function laterStories(most = 300): Promise<Record<string, Later>> {
  const asks = Object.entries((await companyPages())?.asks ?? {}).sort(([, a], [, b]) => b.day.localeCompare(a.day))
  const out: Record<string, Later> = {}
  for (const [id, { h, href, day, earlier }] of asks) for (const from of earlier) if (!(from in out) && Object.keys(out).length < most) out[from] = { id, h, href, day }
  return out
}
