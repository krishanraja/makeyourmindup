// The site counter: counts only, by day, event, from and src, in the fleet database Control Center owns (mym_site_counts).
//
// What is stored is one number per (day, event, from, src). No id, IP address, cookie, email or text is ever kept,
// here or in the database. Every write goes through one database function, mym_site_count, which can only add one to
// a count. The site calls it with MYM_COUNTER_KEY, a key whose only grant is that function, never the service key.
//
// Shared contract with Mindmake and CTRL (the plan approved on 8 Dec 2026): from= names the door or channel a
// reader came from, src= names the surface. Only these values travel; anything else is counted as from=mym, src=none.
// src is open by design: Growth's counted route puts one post key in it per post (growth-makeyourmindup
// specs/subscribe-route.json), so the shape is checked here and the database caps a day at 500 rows, filing any new
// src past that under overflow. sn is Substack Notes, the door Growth's counted route names for it.
import { createHmac, timingSafeEqual } from 'node:crypto'
import { CHANNELS, FROM, type From } from './utm'

// The doors and channels a reader can come from live in lib/utm.ts, the one shared set; they are re-exported here.
export { FROM, type From }

/** Every event the database admits. beat is the site's own daily proof that the counter wrote (app/api/beat, run by
 *  a Vercel cron), so a quiet day with no reader is never read as a day the counter was down. q_open is an arrival on
 *  the week's question card (/q, Build 5). desk_set and ask_answered are My desks' (Build 6, lib/my-desks.ts), posted
 *  only while it is on: desk_set's src is how many desks the reader holds (desks-0 to desks-3), ask_answered's is ask
 *  when Ask about this week found an answer and ask-none when it did not. The question is never sent. The database's
 *  own list (control-center's mym_site_counts migration) must admit both before they are counted. */
export const EVENTS = ['visit', 'save', 'signup', 'q_open', 'beat', 'go:upgrade', 'go:subscribe', 'go:ctrl-start', 'desk_set', 'ask_answered'] as const
export type TallyEvent = (typeof EVENTS)[number]

/** The events a page may post to /api/tally. A sign-up and a /go click are counted by the server only. The question
 *  card posts q_open in place of visit, so one arrival is one count. */
export const CLIENT_EVENTS: readonly TallyEvent[] = ['visit', 'save', 'q_open', 'desk_set', 'ask_answered']

/** A surface: lower case letters, digits and hyphens, at most 32 characters. */
export const SRC = /^[a-z0-9][a-z0-9-]{0,31}$/

export const fromOf = (raw: unknown): From => (FROM as readonly string[]).includes(String(raw)) ? (raw as From) : 'mym'
export const srcOf = (raw: unknown): string => (typeof raw === 'string' && SRC.test(raw) ? raw : 'none')
export const isEvent = (raw: unknown): raw is TallyEvent => (EVENTS as readonly string[]).includes(String(raw))

/** The day a count lands on, in UTC, as the database files it. */
export const dayOf = (d: Date) => d.toISOString().slice(0, 10)
const previousDay = (d: Date) => dayOf(new Date(d.getTime() - 86_400_000))

/** The token a server render embeds for one day. Pages revalidate every 900 to 3600 seconds, so a page can carry
 *  yesterday's token for a while after midnight: tokenFresh accepts today's and yesterday's, and nothing older. */
export function tallyToken(secret: string, day: string) {
  return createHmac('sha256', secret).update('mym-tally:' + day).digest('base64url').slice(0, 32)
}

export function tokenFresh(token: unknown, secret: string, now: Date) {
  if (typeof token !== 'string' || token.length !== 32) return false
  const given = Buffer.from(token)
  return [dayOf(now), previousDay(now)].some((day) => {
    const want = Buffer.from(tallyToken(secret, day))
    return want.length === given.length && timingSafeEqual(want, given)
  })
}

/** The secret, only when it is long enough to mean something. With none set the counter is off. */
export function tallySecret(env: Record<string, string | undefined> = process.env) {
  const s = env.TALLY_SECRET?.trim()
  return s && s.length >= 16 ? s : null
}

/** Crawlers, link previews, scripted fetches and empty user agents are never counted. */
const CRAWLER = /bot|crawl|spider|slurp|archiver|facebookexternalhit|meta-externalagent|embedly|preview|headless|lighthouse|pagespeed|curl|wget|python|httpclient|okhttp|go-http|java\/|node-fetch|axios|undici|scrapy|feedfetcher|monitor|uptime|^$/i
export const isCrawler = (ua: string | null | undefined) => CRAWLER.test((ua || '').trim())

export type Count = { event: TallyEvent; from: From; src: string }

/** Add one to a count. Never throws and never holds a reader up for long: false when the counter is not set up,
 *  the database refused, or it did not answer in time. */
export async function recordCount(c: Count, env: Record<string, string | undefined> = process.env): Promise<boolean> {
  const url = env.MYM_COUNTER_URL?.trim().replace(/\/+$/, '')
  const key = env.MYM_COUNTER_KEY?.trim()
  if (!url || !key || !isEvent(c.event)) return false
  try {
    const res = await fetch(`${url}/rest/v1/rpc/mym_site_count`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        // The gateway wants a project key it knows in apikey; the scoped key rides in Authorization.
        apikey: env.MYM_COUNTER_APIKEY?.trim() || key,
        authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({ p_event: c.event, p_from: fromOf(c.from), p_src: srcOf(c.src) }),
      signal: AbortSignal.timeout(1500),
    })
    return res.ok
  } catch {
    return false
  }
}

// Reading the counts back (scripts/tally-read.mjs). Pure, so the rules are tested without a database.

export type Row = { day: string; event: string; from_door: string; src: string; n: number }
export type DayLine = { day: string; visits: number; total: number; flag: 'ok' | 'missing' | 'suspect' | 'early' }

export function median(xs: readonly number[]) {
  if (!xs.length) return 0
  const s = [...xs].sort((a, b) => a - b)
  const m = Math.floor(s.length / 2)
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
}

const addDays = (day: string, n: number) => dayOf(new Date(Date.parse(day + 'T00:00:00Z') + n * 86_400_000))

/**
 * The last `days` days up to and including `today`, from rows that may reach back further (the read asks for 7 more,
 * so each day has its 7-day median). A day with no beat is missing: the counter did not write that day, so its
 * counts are unknown. A day with a beat and no other row is a quiet day, counted as zero. A day whose visits are
 * more than 10 times the median of the 7 days before it is suspect. A day without 7 days of the counter's life
 * before it is early: it is shown but not judged, so the first week is never called suspect for having no history.
 */
export function summarise(rows: readonly Row[], days: number, today: string) {
  const first = rows.reduce<string | null>((a, r) => (a === null || r.day < a ? r.day : a), null)
  const visitsOn = new Map<string, number>()
  const totalOn = new Map<string, number>()
  const beatOn = new Set<string>()
  for (const r of rows) {
    if (r.event === 'beat') {
      beatOn.add(r.day)
      continue
    }
    totalOn.set(r.day, (totalOn.get(r.day) || 0) + r.n)
    if (r.event === 'visit') visitsOn.set(r.day, (visitsOn.get(r.day) || 0) + r.n)
  }
  const start = addDays(today, -(days - 1))
  const lines: DayLine[] = []
  for (let i = 0; i < days; i++) {
    const day = addDays(start, i)
    const visits = visitsOn.get(day) || 0
    const total = totalOn.get(day) || 0
    let flag: DayLine['flag'] = 'ok'
    if (!beatOn.has(day)) flag = 'missing'
    else if (!first || addDays(first, 7) > day) flag = 'early'
    else {
      const before = Array.from({ length: 7 }, (_, k) => visitsOn.get(addDays(day, -(k + 1))) || 0)
      if (visits > 10 * Math.max(median(before), 1)) flag = 'suspect'
    }
    lines.push({ day, visits, total, flag })
  }
  const inRange = rows.filter((r) => r.day >= start && r.day <= today && r.event !== 'beat')
  const byEvent: Record<string, number> = {}
  const byFrom: Record<string, Record<string, number>> = {}
  const bySrc: Record<string, Record<string, number>> = {}
  for (const r of inRange) {
    byEvent[r.event] = (byEvent[r.event] || 0) + r.n
    ;(byFrom[r.from_door] ||= {})[r.event] = (byFrom[r.from_door][r.event] || 0) + r.n
    ;(bySrc[r.src] ||= {})[r.event] = (bySrc[r.src][r.event] || 0) + r.n
  }
  const go = Object.entries(byEvent).filter(([e]) => e.startsWith('go:')).reduce((n, [, v]) => n + v, 0)
  const social = (event: string) => CHANNELS.reduce((n, c) => n + (byFrom[c]?.[event] || 0), 0)
  return {
    from: start,
    to: today,
    visits: byEvent.visit || 0,
    qOpens: byEvent.q_open || 0,
    socialQOpens: social('q_open'),
    socialSignups: social('signup'),
    saves: byEvent.save || 0,
    signups: byEvent.signup || 0,
    clicks: go,
    byEvent,
    byFrom,
    bySrc,
    days: lines,
    missing: lines.filter((l) => l.flag === 'missing').length,
    suspect: lines.filter((l) => l.flag === 'suspect').length,
  }
}

/**
 * The question card's seven-day test (Build 5 of the plan approved on 8 Dec 2026), on a summary of 7 days. Pass: 30 or
 * more q_open from the social channels and 3 or more sign-ups from them (an assumption, never measured). Kill: fewer
 * than 10 q_open or no sign-up at all; the bios then go back to the subscribe page. Anything between is held. A range
 * with a missing day is not read: unknown, never a pass.
 */
export function qTest(s: Pick<ReturnType<typeof summarise>, 'socialQOpens' | 'socialSignups' | 'missing'>): 'pass' | 'kill' | 'hold' | 'unknown' {
  if (s.missing) return 'unknown'
  if (s.socialQOpens >= 30 && s.socialSignups >= 3) return 'pass'
  if (s.socialQOpens < 10 || s.socialSignups === 0) return 'kill'
  return 'hold'
}

/** My desks' counts out of a summary's bySrc (Build 6): desk setters by how many desks they hold, Ask questions by
 *  whether they found an answer, and sign-ups from the desk pages (src desk-<slug>). */
export function desksCounts(s: Pick<ReturnType<typeof summarise>, 'bySrc'>) {
  const at = (src: string, event: string) => s.bySrc[src]?.[event] || 0
  const setters = [1, 2, 3].reduce((n, k) => n + at('desks-' + k, 'desk_set'), 0)
  const several = at('desks-2', 'desk_set') + at('desks-3', 'desk_set')
  const answered = at('ask', 'ask_answered'),
    asked = answered + at('ask-none', 'ask_answered')
  const deskSignups = Object.entries(s.bySrc).reduce((n, [src, c]) => n + (src.startsWith('desk-') ? c.signup || 0 : 0), 0)
  return { setters, several, asked, answered, deskSignups }
}

type Verdict = 'pass' | 'kill' | 'hold' | 'unknown'

/**
 * My desks' seven-day test (Build 6 of the plan approved on 8 Dec 2026), on a summary of 7 days. It starts only once
 * Save has passed, and it has two parts with two different kills, so each gets its own verdict:
 * - ask: kill below 5 questions (Ask is unmounted); pass when half or more of 5 or more questions are answered.
 * - chips: kill with no sign-up from a desk page (the chips go back to one desk); pass when 10% or more of desk setters
 *   hold two or more desks and 3 or more sign-ups come from desk pages.
 * Anything between is held. `all` passes only when both pass, and is kill when either is. A range with a missing day is
 * unknown for every part, never a pass. desk_set is counted once per visit that changed the desks (MyDesks.tsx
 * useDeskSetCount), so setters are visits, not readers: a reader who comes back and changes again is counted again.
 */
export function desksTest(s: Pick<ReturnType<typeof summarise>, 'bySrc' | 'missing'>): { ask: Verdict; chips: Verdict; all: Verdict } {
  if (s.missing) return { ask: 'unknown', chips: 'unknown', all: 'unknown' }
  const c = desksCounts(s)
  const ask: Verdict = c.asked < 5 ? 'kill' : c.answered / c.asked >= 0.5 ? 'pass' : 'hold'
  const chips: Verdict = c.deskSignups === 0 ? 'kill' : c.setters > 0 && c.several / c.setters >= 0.1 && c.deskSignups >= 3 ? 'pass' : 'hold'
  const all: Verdict = ask === 'kill' || chips === 'kill' ? 'kill' : ask === 'pass' && chips === 'pass' ? 'pass' : 'hold'
  return { ask, chips, all }
}
