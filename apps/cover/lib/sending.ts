import { publicationLink } from './articles'
import { BRAIN_FOOD_PREFIX, isBrainFood } from './brain-food'
import { CONFIG } from './content'
import { readArchive } from './rss'

// Is Brain Food sending? One answer, read from Substack's archive, that every gate reads: the send gate on feature
// pull requests (scripts/check-sending.mjs), and Mindmake and CTRL through /.well-known/publication.json. A Brain Food
// post is one whose title starts "Brain Food: " (growth-makeyourmindup jobs/edition.md, step 3). It is sending while
// the newest one is 7 days old or less. An archive that cannot be read, or that answers with no posts at all, is
// unknown, never a pass: missing evidence holds the gate the same way a late edition does.

export { BRAIN_FOOD_PREFIX }
export const MAX_AGE_DAYS = 7
export const ARCHIVE_LIMIT = 25
const DAY = 86_400_000

export type SendingState = 'sending' | 'stale' | 'unknown'
export type Sending = {
  state: SendingState
  /** The newest Brain Food post's date as Substack holds it, or null when none was found or the archive was not read. */
  last_brain_food_sent: string | null
  /** Whole and part days since that post, to one decimal place. */
  age_days: number | null
  checked_at: string
  reason: string
}

/** The newest 25 posts, the most Substack's archive answers: it refuses limit=30 or more with HTTP 400 (read 9 Dec 2026), which left the gate unknown. */
export function archiveUrl(): string {
  return `${CONFIG.substackUrl}/api/v1/archive?sort=new&limit=${ARCHIVE_LIMIT}`
}

/** The verdict on one archive answer. raw is the archive's JSON; read is false when the archive did not answer. */
export function judge(raw: unknown, now: Date, read = true): Sending {
  const checked_at = now.toISOString()
  const unknown = (reason: string): Sending => ({ state: 'unknown', last_brain_food_sent: null, age_days: null, checked_at, reason })
  if (!read) return unknown('the Substack archive could not be read')
  let posts
  try {
    posts = readArchive(raw).filter(p => publicationLink(p.link) && Date.parse(p.date) <= now.getTime())
  } catch {
    return unknown('the Substack archive did not answer with a list of posts')
  }
  if (!posts.length) return unknown('the Substack archive returned no verifiable posts')
  const editions = posts.filter((p) => isBrainFood(p.title)).sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
  const last = editions[0]
  if (!last) {
    return { state: 'stale', last_brain_food_sent: null, age_days: null, checked_at, reason: `no Brain Food post in the newest ${posts.length}` }
  }
  const age = (now.getTime() - Date.parse(last.date)) / DAY
  const age_days = Math.round(age * 10) / 10
  if (age > MAX_AGE_DAYS) {
    return { state: 'stale', last_brain_food_sent: last.date, age_days, checked_at, reason: `the last Brain Food is ${age_days} days old, more than ${MAX_AGE_DAYS}` }
  }
  return { state: 'sending', last_brain_food_sent: last.date, age_days, checked_at, reason: `the last Brain Food is ${age_days} days old` }
}

/** Read the archive live and judge it. Two tries a second apart; any failure is unknown. */
export async function readSending(now: Date = new Date(), fetcher: typeof fetch = fetch, init: RequestInit = {}): Promise<Sending> {
  const once = async () => {
    const res = await fetcher(archiveUrl(), {
      ...init,
      headers: { 'user-agent': 'makeyourmindup-cover', accept: 'application/json' },
      signal: init.signal ? AbortSignal.any([init.signal, AbortSignal.timeout(10_000)]) : AbortSignal.timeout(10_000),
    })
    if (!res.ok) throw new Error(`archive: ${res.status}`)
    return res.json()
  }
  let raw: unknown
  try {
    try {
      raw = await once()
    } catch {
      if (init.signal?.aborted) return judge(null, now, false)
      await new Promise((r) => setTimeout(r, 1000))
      if (init.signal?.aborted) return judge(null, now, false)
      raw = await once()
    }
  } catch {
    return judge(null, now, false)
  }
  return judge(raw, now)
}

/** A cached offer can outlive its evidence. Pass the first unconfirmed
 * millisecond to the reader, or zero on failure. The seven-day gate is inclusive. */
export async function sendingUntil(limitMs = 2500): Promise<number> {
  const controller = new AbortController()
  let timer: ReturnType<typeof setTimeout> | undefined
  const late = new Promise<number>((resolve) => {
    timer = setTimeout(() => { controller.abort(); resolve(0) }, limitMs)
  })
  const read = readSending(new Date(), fetch, { next: { revalidate: 900 }, signal: controller.signal } as RequestInit)
    .then(s => {
      if (s.state !== 'sending' || !s.last_brain_food_sent) return 0
      const end = Date.parse(s.last_brain_food_sent) + DAY * MAX_AGE_DAYS + 1
      return end > Date.now() ? end : 0
    }, () => 0)
  try {
    return await Promise.race([read, late])
  } finally {
    clearTimeout(timer)
  }
}

export async function sendingNow(limitMs = 2500) {
  return (await sendingUntil(limitMs)) > 0
}

/** The body of /.well-known/publication.json: the one public "Brain Food sent" value. */
export function publication(s: Sending) {
  return {
    schema: 'makeyourmindup-publication/1',
    publication: 'makeyourmindup',
    newsletter: 'Brain Food',
    last_brain_food_sent: s.last_brain_food_sent,
    sending: s.state === 'sending',
    state: s.state,
    max_age_days: MAX_AGE_DAYS,
    checked_at: s.checked_at,
  }
}
