// What a reader saves: a story, one of our pieces, a company or a measured number.
//
// The list lives in the browser's own storage and nowhere else, up to SAVE_CAP things, newest first. Each is known by a
// short id, the grammar the site, Brain Food's Save links (content-engine config/weekly-edition.json) and CTRL share:
//   story:<YYYY-MM-DD>/<item id>   a story in the daily edition of that day
//   piece:<piece id>               one of the publication's pieces, by content-engine's catalogue id
//   company:<slug>                 a company page
//   number:<slug>                  a measured number
// An id is a pointer, never content. CTRL looks each one up for itself, so what travels there is the list of ids alone.
// Pure functions, so the rules are tested without a browser (tests/saves.test.ts).
import { storyPath } from './desks'
import type { Item, Sector } from './hub'

export const SAVE_CAP = 100
/** The most one press takes to a reader's Brain. CTRL's /start keeps this many through a sign-in. */
export const CARRY = 12
export const SAVES_KEY = 'mymu-saves'

export type Kind = 'story' | 'piece' | 'company' | 'number'
export type Saveable = {
  id: string; title: string
  /** Who published it, or what sort of page it is. */
  by: string
  /** Where it reads on this site, or the piece on Substack. */
  href: string
  /** The publisher's own page, for a story. */
  url?: string
  /** The day it is dated. */
  day?: string
  /** A number as it stood on that day, such as 10.7%. */
  fig?: string
  /** Our own piece's cover, on Substack's servers. */
  cover?: string
  /** The industry whose photograph stands for it when no company in it has a logo. */
  room?: Sector
}
export type Saved = Saveable & { at: number; /** When it was last taken to the reader's Brain. */ took?: number }

const DAY = /^\d{4}-\d{2}-\d{2}$/
const realDay = (d: string) => DAY.test(d) && new Date(Date.parse(d) || 0).toISOString().slice(0, 10) === d
const SHAPES: [Kind, RegExp][] = [['story', /^story:(\d{4}-\d{2}-\d{2})\/([a-z0-9][a-z0-9._-]{0,79})$/i], ['piece', /^piece:([a-z0-9][a-z0-9_-]{0,79})$/i],
  ['company', /^company:([a-z0-9]+(?:-[a-z0-9]+)*)$/], ['number', /^number:([a-z0-9]+(?:-[a-z0-9]+)*)$/]]
export type SaveRef = { kind: Kind; id: string; /** The edition's day, for a story. */ day?: string; key: string }
/** An id read from anywhere, or null when it is not one of the four. */
export function saveRef(raw: unknown): SaveRef | null {
  if (typeof raw !== 'string' || raw.length > 120) return null
  for (const [kind, shape] of SHAPES) {
    const m = shape.exec(raw)
    if (!m) continue
    if (kind === 'story') return realDay(m[1]) ? { kind, id: raw, day: m[1], key: m[2] } : null
    const key = m[1].toLowerCase()
    return { kind, id: kind + ':' + key, key }
  }
  return null
}

/** What makes two saves the same thing. A story carried into another day's edition keeps its item id and is one story. */
const same = (a: string) => { const r = saveRef(a); return r ? r.kind + ':' + r.key : a }

const words = (s: unknown, most: number) => typeof s === 'string' && s.trim() ? s.replace(/\s+/g, ' ').trim().slice(0, most) : null
const https = (u: unknown): u is string => typeof u === 'string' && u.length <= 2048 && /^https:\/\/[^\s"<>]+$/.test(u)
const here = (u: unknown): u is string => typeof u === 'string' && u.length <= 300 && /^\/(?!\/)[^\s"<>]*$/.test(u)
const COVERS = /^https:\/\/substack(cdn\.com|-post-media\.s3\.amazonaws\.com)\//
/** One save as it may be kept, or null. A field that is not well formed takes the whole save with it. */
export function clean(raw: unknown): Saved | null {
  if (!raw || typeof raw !== 'object') return null
  const r = raw as Record<string, unknown>, ref = saveRef(r.id), title = words(r.title, 240), by = words(r.by, 80)
  if (!ref || !title || !by || !(https(r.href) || here(r.href)) || (r.url !== undefined && !https(r.url))) return null
  const art = https(r.cover) && COVERS.test(r.cover) ? r.cover : null, fig = words(r.fig, 12), time = (x: unknown) => typeof x === 'number' && Number.isFinite(x) && x > 0 ? x : 0
  return { id: ref.id, title, by, href: r.href as string, ...(r.url ? { url: r.url as string } : {}), ...(typeof r.day === 'string' && realDay(r.day.length === 7 ? r.day + '-01' : r.day) ? { day: r.day } : {}),
    ...(typeof r.room === 'string' && /^[a-z_]{2,24}$/.test(r.room) ? { room: r.room as Sector } : {}), ...(fig ? { fig } : {}), ...(art ? { cover: art } : {}), at: time(r.at), ...(time(r.took) ? { took: time(r.took) } : {}) }
}
/** The stored list. A broken entry is dropped by itself, never the list. */
export function readSaves(raw: string | null): Saved[] {
  let list: unknown
  try { list = JSON.parse(raw ?? '[]') } catch { return [] }
  const seen = new Set<string>()
  return (Array.isArray(list) ? list : []).flatMap(x => { const s = clean(x); return s && !seen.has(same(s.id)) && seen.add(same(s.id)) ? [s] : [] }).slice(0, SAVE_CAP)
}
export const isSaved = (list: readonly Saved[], id: string) => list.some(s => same(s.id) === same(id))
/** Saved once: a second time changes nothing. Past the cap the oldest goes. */
export function addSave(list: Saved[], what: Saveable, at: number): Saved[] {
  const s = clean({ ...what, at })
  return s && !isSaved(list, s.id) ? [s, ...list].slice(0, SAVE_CAP) : list
}
export const dropSave = (list: Saved[], id: string) => list.filter(s => same(s.id) !== same(id))

/** A story in the edition of `date`. The fallback edition has no page, so nothing on it can be saved. */
export const ofStory = (date: string, i: Pick<Item, 'id' | 'headline' | 'source' | 'url' | 'date' | 'subsector'>): Saveable | null =>
  saveRef(`story:${date}/${i.id}`) && { id: `story:${date}/${i.id}`, title: i.headline, by: i.source, href: storyPath(date, i.id), url: i.url, day: i.date, room: i.subsector }
/** A story as the front page shows it: the day's news, or the piece of our own that leads. */
export const ofShown = (date: string, s: { own?: { link: string; date: string; piece_id?: string; image?: string }; item: Parameters<typeof ofStory>[1] }) =>
  s.own ? ofPiece({ ...s.own, title: s.item.headline }) : ofStory(date, s.item)
/** One of our own pieces, only when the catalogue gave its id. */
export const ofPiece = (p: { piece_id?: string; link: string; title: string; date: string; image?: string }): Saveable | null => {
  const ref = p.piece_id ? saveRef('piece:' + p.piece_id) : null
  return ref && { id: ref.id, title: p.title, by: 'makeyourmindup', href: p.link, day: p.date.slice(0, 10), ...(p.image ? { cover: p.image } : {}) }
}
/** A story a company page gathered. Its link says which edition ran it; one from a lane has no edition of its own. */
export function ofGathered(s: { id: string; href: string; headline: string; source: string; url: string; day: string; room?: Sector }): Saveable | null {
  const ran = /^\/edition\/(\d{4}-\d{2}-\d{2})#/.exec(s.href)
  return ran && saveRef(`story:${ran[1]}/${s.id}`) && { id: `story:${ran[1]}/${s.id}`, title: s.headline, by: s.source, href: s.href, url: s.url, day: s.day, room: s.room }
}

/** The saves as plain text a reader can paste anywhere. */
export const asNotes = (list: readonly Saved[], heading: string, site: string) =>
  [heading, ...list.map((s, i) => [`${i + 1}. ${s.title}`, `   ${s.by}${s.day ? ', ' + s.day : ''}`, `   ${s.url ?? (s.href.startsWith('/') ? site + s.href : s.href)}`].join('\n'))].join('\n\n') + '\n'

/** The saves one press takes: the newest that have not gone before, or, when every one has, the newest of all. */
export function toCarry(list: readonly Saved[]): { ids: string[]; fresh: number } {
  const fresh = list.filter(s => !s.took), from = fresh.length ? fresh : list
  return { ids: from.slice(0, CARRY).map(s => s.id), fresh: fresh.length }
}
/** Ids as they may travel: well formed, each once, no more than one press takes. */
export const carried = (raw: readonly unknown[]): string[] => [...new Set(raw.flatMap(r => saveRef(r)?.id ?? []))].slice(0, CARRY)
export const carryHref = (ids: readonly string[]) => '/go/ctrl-start?' + new URLSearchParams({ from: 'mym', src: 'saved', saves: carried(ids).join(',') })
