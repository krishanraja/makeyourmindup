// The one set of from values every door and channel shares (the plan approved on 8 Dec 2026), and the links built
// on it. lib/tally.ts counts by these, lib/go.ts sends by them, and the week's question card (/q) is where the social
// channels arrive. A value outside this set is never trusted: tally.ts counts it as from=mym.

/** The doors and channels a reader can come from. The database (mym_site_counts) refuses any other. */
export const FROM = ['mym', 'mm', 'ctrl', 'ask', 'bf', 'li', 'ig', 'fb', 'yt', 'tt', 'sn', 'welcome'] as const
export type From = (typeof FROM)[number]

/** The social channels, each a from value. These are the ones a bio, a video's description or a post points at /q
 *  with: LinkedIn, Instagram, Facebook, YouTube and TikTok. */
export const CHANNELS = ['li', 'ig', 'fb', 'yt', 'tt'] as const
export type Channel = (typeof CHANNELS)[number]

/** The social channel a raw ?from= names, or null for anything else (another door, a typo, nothing). */
export const channelOf = (raw: unknown): Channel | null => ((CHANNELS as readonly string[]).includes(String(raw)) ? (raw as Channel) : null)

const DAY = /^\d{4}-\d{2}-\d{2}$/
const realDay = (d: string) => DAY.test(d) && !Number.isNaN(Date.parse(d + 'T00:00:00Z')) && new Date(d + 'T00:00:00Z').toISOString().slice(0, 10) === d

/** The week's question card: /q, or one week's own card at /q/<date>. */
export function qPath(date?: string) {
  if (date === undefined) return '/q'
  if (!realDay(date)) throw new Error('qPath: a real YYYY-MM-DD date')
  return '/q/' + date
}

/** The link a channel shares: the card with ?from=<channel>, so the arrival is counted as q_open from that channel.
 *  `site` is the publication's own address (content/config.json siteUrl). */
export function qUrl(site: string, channel: Channel | null, date?: string) {
  const url = new URL(qPath(date), site)
  if (channel) url.searchParams.set('from', channel)
  return url.href
}

/** The same page with src set, for counting a sign-up by the surface it came from (src=q on the card). from stays as
 *  the reader arrived with it. An address that will not parse is returned as it was. */
export function withSrc(href: string, src: string) {
  try {
    const u = new URL(href)
    u.searchParams.set('src', src)
    u.hash = ''
    return u.href
  } catch {
    return href
  }
}
