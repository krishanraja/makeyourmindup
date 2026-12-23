import { isBrainFood } from './brain-food'
import { CONFIG } from './content'
import { https, isEditionDate, isTimestamp, londonDay } from './publication-data'

/** One address for one post, whatever the casing, query or trailing slash it was recorded with. */
export function postKey(url: string): string {
  try {
    const u = new URL(url)
    return `${u.hostname.toLowerCase().replace(/^www\./, '')}${u.pathname.toLowerCase().replace(/\/+$/, '')}`
  } catch {
    return url
  }
}

const since = Date.parse(CONFIG.relaunchDate)
type Article = { title: string; link: string; date: string }

// RFC 822 dates may carry a numeric offset. Validate the original wall
// clock before applying it, since Date.parse can silently roll a bad date.
export function articleTime(date: string) {
  if (isEditionDate(date) || isTimestamp(date)) return Date.parse(date)
  const match = /^(?:(Sun|Mon|Tue|Wed|Thu|Fri|Sat), )?(\d{1,2}) ([A-Z][a-z]{2}) (\d{4}) (\d{2}:\d{2}:\d{2}) (GMT|[+-](?:[01]\d|2[0-3])[0-5]\d)$/.exec(date)
  if (!match) return NaN
  const [, weekday, day, month, year, time, zone] = match
  const wall = day.padStart(2, '0') + ' ' + month + ' ' + year + ' ' + time
  const utc = new Date(wall + ' GMT').toUTCString()
  if (utc.slice(5) !== wall + ' GMT' || (weekday && !utc.startsWith(weekday))) return NaN
  return Date.parse(wall + ' ' + zone)
}

export function publicationLink(link: unknown): link is string {
  if (!https(link)) return false
  const url = new URL(link)
  return url.origin === CONFIG.substackUrl && /^\/p\/[^/]+\/?$/.test(url.pathname)
}

/** Apply the same rules to every source. Sort before deduplication so the
 * latest valid version wins, and omit future posts from historical editions. */
export function articles<T extends Article>(rows: T[], through?: string, now = Date.now()): T[] {
  const byLink = new Map<string, T>()
  const eligible = rows.filter(p => {
    if (!p?.title?.trim() || !publicationLink(p.link) || /^video\s*:/i.test(p.title) || isBrainFood(p.title)) return false
    const t = articleTime(p.date)
    if (!(t >= since && t <= now)) return false
    return !through || londonDay(new Date(t)) <= through
  }).sort((a, b) => articleTime(b.date) - articleTime(a.date))
  for (const p of eligible) {
    const key = postKey(p.link)
    if (!byLink.has(key)) byLink.set(key, p)
  }
  return [...byLink.values()]
}
