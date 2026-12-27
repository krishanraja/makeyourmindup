import { unstable_cache } from 'next/cache'
import { cache } from 'react'
import { companies, type Companies } from './companies'
import { parseSnapshot, readHub, type Snapshot } from './hub'
import { archiveDates } from './published'

/** How far back the company pages read: about six months of mornings. */
export const EDITIONS_READ = 180
const AT_ONCE = 8, HOUR = 3600, WEEK = 604_800, DAY_MS = 86_400_000

/** Reads the editions and joins them. A past edition no longer changes, so it is asked for once a week.
 *
 *  An edition that is not there, or that no longer parses, is left out: waiting for it would hold every page hostage to
 *  one bad day. Any other failure throws, because a feed that did not answer says nothing about a story, and neither
 *  does one that has suddenly lost many. */
export async function readCompanies(now = Date.now()): Promise<Companies> {
  const dates = (await archiveDates())?.slice(0, EDITIONS_READ)
  if (!dates?.length) throw new Error('The list of editions could not be read')
  const editions: Snapshot[] = []
  for (let i = 0; i < dates.length; i += AT_ONCE) {
    const rows = await Promise.all(dates.slice(i, i + AT_ONCE).map(async day => {
      const raw = await readHub({ date: day }, now - Date.parse(day) > 3 * DAY_MS ? WEEK : HOUR)
      try {
        const edition = raw === null ? null : parseSnapshot(raw)
        return edition?.edition_date === day ? edition : null
      } catch { return null }
    }))
    editions.push(...rows.filter((e): e is Snapshot => e !== null))
  }
  if (dates.length - editions.length > Math.max(1, dates.length * 0.05)) throw new Error('Too many editions are missing')
  const all = companies(editions)
  if (!all) throw new Error('No edition could be read')
  return all
}

// One joined answer for every page that asks: the company pages, the six industry pages, the sitemap and llms.txt. A
// read that throws is never stored, so while the feed is down they all keep the last good answer. The answer outlives a
// build, so it is filed under the feed it came from; change the number when the shape of the answer changes.
const stored = unstable_cache(() => readCompanies(), ['company-pages', '1', process.env.HUB_URL ?? ''], { revalidate: 900 })

/** The companies so far, or null when there has never been a good read. */
export const companyPages = cache((): Promise<Companies | null> => stored().catch(() => null))
