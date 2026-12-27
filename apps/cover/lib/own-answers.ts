// A reader's own answers: one line under a story's question, kept in this browser and nowhere else.
//
// Nothing here is sent anywhere. The server says which earlier questions a story comes back to (lib/threads.ts); whether
// this reader answered one of them is worked out on their own device. Pure, so the rules are tested without a browser.
import type { Named } from './companies'

export const KEY = 'mymu-answers'
/** The most answers a browser keeps. Past it the oldest goes. */
export const MOST_KEPT = 200
export const LONGEST = 240

/** A story's question as a page hands it over: what is kept beside the answer, and the earlier questions it comes back to. */
export type Ask = { q: string; h: string; href: string; day: string; cast: Named[]; earlier: string[] }
export type Asks = Record<string, Ask>
/** One answer, with enough of the story beside it to be read again without asking the site for anything. */
export type Own = Omit<Ask, 'earlier'> & { id: string; at: number; text: string; /** The answer it followed. */ after?: string; mind?: 'same' | 'changed' }
/** A later story that comes back to a question. */
export type Later = Pick<Own, 'id' | 'h' | 'href' | 'day'>

const line = (x: unknown, max: number) => typeof x === 'string' ? x.replace(/\s+/g, ' ').trim().slice(0, max) : ''
/** A day, or a month where that is all the source gave. */
const day = (x: unknown) => typeof x === 'string' && /^\d{4}-\d{2}(-\d{2})?$/.test(x) && !Number.isNaN(Date.parse(x))
/** An address on this site, so a kept link can never lead anywhere else. */
const here = (x: unknown): x is string => typeof x === 'string' && /^\/(?![/\\])[^\s"<>\\]{0,300}$/.test(x)
const slug = (x: unknown): x is string => typeof x === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(x)

/** One answer as it may be kept, else nothing. */
function clean(raw: unknown): Own | null {
  if (!raw || typeof raw !== 'object') return null
  const r = raw as Record<string, unknown>
  const id = line(r.id, 160), q = line(r.q, 240), h = line(r.h, 300), text = line(r.text, LONGEST)
  if (!id || !q || !h || !text || !here(r.href) || !day(r.day) || typeof r.at !== 'number' || !Number.isFinite(r.at)) return null
  const cast = (Array.isArray(r.cast) ? r.cast : []).flatMap((c: unknown): Named[] => {
    const n = c as Partial<Named> | null
    return n && slug(n.slug) && line(n.name, 80) ? [{ slug: n.slug, name: line(n.name, 80) }] : []
  }).slice(0, 12)
  return { id, q, h, href: r.href, day: r.day as string, cast, at: r.at, text,
    ...(line(r.after, 160) && { after: line(r.after, 160) }), ...((r.mind === 'same' || r.mind === 'changed') && { mind: r.mind }) }
}

/** The answers as the browser holds them, newest first. A broken one is dropped, never the list. */
export function read(stored: string | null): Own[] {
  let raw: unknown
  try { raw = JSON.parse(stored ?? '[]') } catch { return [] }
  const seen = new Set<string>()
  return (Array.isArray(raw) ? raw : []).map(clean).filter((o): o is Own => o !== null && !seen.has(o.id) && Boolean(seen.add(o.id)))
    .sort((a, b) => b.at - a.at).slice(0, MOST_KEPT)
}

/** Keep an answer. A second answer to the same story takes the place of the first, and keeps what the first followed;
 *  new words on an answer marked still true mean it is not the same any more. */
export function keep(list: Own[], id: string, ask: Ask, text: string, at: number, back?: { to: Own; mind: 'same' | 'changed' }): Own[] {
  const old = list.find(o => o.id === id), { earlier: _, ...story } = ask
  const next = clean({ ...story, id, text, at, ...(back ? { after: back.to.id, mind: back.mind } : { after: old?.after, mind: old?.mind === 'same' && line(text, LONGEST) !== old.text ? 'changed' : old?.mind }) })
  return next ? [next, ...list.filter(o => o.id !== id)].slice(0, MOST_KEPT) : list
}
export const drop = (list: Own[], id: string) => list.filter(o => o.id !== id)

/** What this reader last said, before this story, on a question it comes back to, or nothing. */
export function comesBack(list: Own[], id: string, ask: Ask): Own | null {
  let best: Own | null = null
  for (const from of ask.earlier) {
    let said = list.find(o => o.id === from)
    // They may have answered again since. Follow it to the last thing they said, and never round in a circle.
    for (const been = new Set<string>(); said && !been.has(said.id);) {
      been.add(said.id)
      said = list.find(o => o.after === said!.id && o.id !== id && o.day < ask.day && !been.has(o.id)) ?? said
    }
    if (said && said.id !== id && (!best || said.at > best.at)) best = said
  }
  return best
}

/** The answers that come back on one page, by the story each comes back under. One answer comes back once, under the
 *  newest story that asks it, so a reader never meets the same line of theirs twice on the way down. */
export function returning(list: Own[], asks: Asks): Record<string, Own> {
  const out: Record<string, Own> = {}, used = new Set<string>()
  if (!list.length) return out
  for (const [id, ask] of Object.entries(asks).sort(([, a], [, b]) => b.day.localeCompare(a.day))) {
    const said = list.some(o => o.id === id) ? null : comesBack(list, id, ask)
    if (said && !used.has(said.id)) { out[id] = said; used.add(said.id) }
  }
  return out
}

/** The day an answer was written, by the reader's own clock. */
export const written = (at: number) => { const d = new Date(at); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-') }
export const changes = (list: Own[]) => list.filter(o => o.mind === 'changed').length
/** The companies in the stories this reader answered, most first. */
export function around(list: Own[]): (Named & { shared: number })[] {
  const by = new Map<string, Named & { shared: number }>()
  for (const o of list) for (const c of o.cast) by.set(c.slug, { ...c, shared: (by.get(c.slug)?.shared ?? 0) + 1 })
  return [...by.values()].sort((a, b) => b.shared - a.shared || a.name.localeCompare(b.name))
}
/** Every answer as plain words, for a reader to paste wherever they like. */
export const plain = (list: Own[], site: string, date: (day: string) => string) =>
  list.map(o => [date(written(o.at)), o.q, o.text, o.h, site + o.href].join('\n')).join('\n\n')
