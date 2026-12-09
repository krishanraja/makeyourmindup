// Saves (Build 4 of the plan approved on 8 Dec 2026): a reader keeps a story or a piece on this device, and can copy
// what they kept as plain notes with sources and dates.
//
// What is kept is a short list in the browser's own storage (localStorage), up to 50, newest first. Nothing about a
// save leaves the device but one count, by from and src, with no id (lib/tally.ts). The ids are the shared save-id
// grammar that CTRL admits later, and nothing else:
//   piece:<piece_id>               one of the publication's own pieces, by content-engine's catalogue id
//   story:<YYYY-MM-DD>/<item id>   one story in the daily edition of that date
// Pure functions here, so the rules are tested without a browser; the components keep the storage and the events.
import { storyPath } from './desks'
import type { Item, Snapshot } from './hub'

/** The most saves a device keeps. A new save past it drops the oldest. */
export const SAVE_CAP = 50
/** Where the list is kept in localStorage. */
export const SAVES_KEY = 'mymu-saves'
/** Set once the first save has asked for an email, so it asks once. */
export const ASKED_KEY = 'mymu-save-asked'

const PIECE = /^[a-z0-9][a-z0-9_-]{0,79}$/i
const ITEM = /^[a-z0-9][a-z0-9._-]{0,79}$/i
const DAY = /^\d{4}-\d{2}-\d{2}$/

export type SaveId = { kind: 'piece'; piece: string } | { kind: 'story'; date: string; item: string }

/** One saved thing, with what the Saved sheet and the notes show, so nothing has to be fetched again. */
export type SaveEntry = {
  id: string
  /** The headline or the piece's title. */
  title: string
  /** Who published it: the story's source, or makeyourmindup for a piece. */
  source: string
  /** The primary source's address, or the piece's own. */
  url: string
  /** The story's date as its source gives it (YYYY-MM-DD, or YYYY-MM when only the month is known). */
  date: string
  /** Where it reads on this site: the dated edition's story, or the piece. */
  href: string
  /** When it was saved, in milliseconds. */
  at: number
}
export type Saveable = Omit<SaveEntry, 'at'>

const realDay = (d: string) => DAY.test(d) && !Number.isNaN(Date.parse(d + 'T00:00:00Z')) && new Date(d + 'T00:00:00Z').toISOString().slice(0, 10) === d

export const pieceId = (piece: string) => (PIECE.test(piece) ? 'piece:' + piece.toLowerCase() : null)
export const storyId = (date: string, item: string) => (realDay(date) && ITEM.test(item) ? `story:${date}/${item}` : null)

/** A save id read from anywhere (a link, the storage): the grammar or nothing. */
export function parseSaveId(raw: unknown): SaveId | null {
  if (typeof raw !== 'string' || raw.length > 120) return null
  if (raw.startsWith('piece:')) {
    const piece = raw.slice(6)
    return PIECE.test(piece) ? { kind: 'piece', piece: piece.toLowerCase() } : null
  }
  const m = /^story:(\d{4}-\d{2}-\d{2})\/(.+)$/.exec(raw)
  return m && realDay(m[1]) && ITEM.test(m[2]) ? { kind: 'story', date: m[1], item: m[2] } : null
}

const https = (u: unknown): u is string => typeof u === 'string' && /^https:\/\/[^\s"<>]+$/.test(u) && u.length <= 2048
const local = (u: unknown): u is string => typeof u === 'string' && /^\/[^\s"<>]*$/.test(u) && !u.startsWith('//') && u.length <= 300
const text = (s: unknown, max: number) => (typeof s === 'string' && s.trim() ? s.replace(/\s+/g, ' ').trim().slice(0, max) : null)

/** One entry as it may be kept: every field well formed, else nothing. */
export function cleanEntry(raw: unknown): SaveEntry | null {
  if (!raw || typeof raw !== 'object') return null
  const r = raw as Record<string, unknown>
  const title = text(r.title, 240),
    source = text(r.source, 80),
    date = typeof r.date === 'string' && /^\d{4}-\d{2}(-\d{2})?$/.test(r.date) ? r.date : null
  if (!parseSaveId(r.id) || !title || !source || !date || !https(r.url) || !(https(r.href) || local(r.href))) return null
  const at = typeof r.at === 'number' && Number.isFinite(r.at) && r.at > 0 ? r.at : 0
  return { id: r.id as string, title, source, url: r.url as string, date, href: r.href as string, at }
}

/** The list as the storage holds it, read leniently: a broken entry is dropped, never the list. */
export function readSaves(stored: string | null): SaveEntry[] {
  if (!stored) return []
  let raw: unknown
  try {
    raw = JSON.parse(stored)
  } catch {
    return []
  }
  if (!Array.isArray(raw)) return []
  const seen = new Set<string>()
  const out: SaveEntry[] = []
  for (const r of raw) {
    const e = cleanEntry(r)
    if (e && !seen.has(e.id)) {
      seen.add(e.id)
      out.push(e)
    }
  }
  return out.slice(0, SAVE_CAP)
}

export const isSaved = (list: readonly SaveEntry[], id: string) => list.some((e) => e.id === id)

/** Save once: a second save of the same id changes nothing. Newest first, and past the cap the oldest goes. */
export function addSave(list: readonly SaveEntry[], entry: Saveable, at = Date.now(), cap = SAVE_CAP): SaveEntry[] {
  const clean = cleanEntry({ ...entry, at })
  if (!clean || isSaved(list, clean.id)) return [...list]
  return [clean, ...list].slice(0, cap)
}

export const removeSave = (list: readonly SaveEntry[], id: string) => list.filter((e) => e.id !== id)

// What can be saved, from what the pages already hold.

/** A story in the daily edition of `editionDate`. */
export function storyEntry(editionDate: string, item: Pick<Item, 'id' | 'headline' | 'source' | 'url' | 'date'>): Saveable | null {
  const id = storyId(editionDate, item.id)
  if (!id) return null
  return { id, title: item.headline, source: item.source, url: item.url, date: item.date, href: storyPath(editionDate, item.id) }
}

/** One of the publication's own pieces, only when content-engine's catalogue gave its id. */
export function pieceEntry(p: { piece_id?: string; link: string; title: string; date: string }): Saveable | null {
  const id = p.piece_id ? pieceId(p.piece_id) : null
  if (!id) return null
  return { id, title: p.title, source: 'makeyourmindup', url: p.link, date: p.date.slice(0, 10), href: p.link }
}

/**
 * The thing a Brain Food Save link names, found in what the site already reads: a story in the last 14 daily editions
 * (lib/published.ts recentEditions), so a Saturday link to a story from five days earlier still lands, and a piece in
 * the catalogue-joined posts. A story is looked for in its own edition first, then in any of the recent ones, newest
 * first, because a weekly card can name a story by the day its source ran it. Nothing found is null, never a guess.
 */
export function resolveSave(raw: unknown, editions: readonly Snapshot[], pieces: readonly { piece_id?: string; link: string; title: string; date: string }[]): Saveable | null {
  const id = parseSaveId(raw)
  if (!id) return null
  if (id.kind === 'piece') {
    const p = pieces.find((x) => x.piece_id?.toLowerCase() === id.piece)
    return p ? pieceEntry(p) : null
  }
  const newest = [...editions].sort((a, b) => b.edition_date.localeCompare(a.edition_date))
  const own = newest.find((e) => e.edition_date === id.date)
  const hit = own?.items.find((i) => i.id === id.item) ? own : newest.find((e) => e.items.some((i) => i.id === id.item))
  const item = hit?.items.find((i) => i.id === id.item)
  return hit && item ? storyEntry(hit.edition_date, item) : null
}

// Copy as notes: a plain list a reader can paste anywhere.

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

/** 3 December 2026, or November 2026 when only the month is known. */
export function noteDate(date: string) {
  const [y, m, d] = date.split('-').map(Number)
  if (!y || !m || m > 12) return date
  return (d ? d + ' ' : '') + MONTHS[m - 1] + ' ' + y
}

/** The saves as plain text: a heading line, then each one numbered with its source, its date and its address. */
export function notesText(list: readonly SaveEntry[], heading: string, site: string) {
  const lines = [heading, '']
  list.forEach((e, i) => {
    lines.push(`${i + 1}. ${e.title}`)
    lines.push(`   ${e.source}, ${noteDate(e.date)}`)
    lines.push(`   ${e.url}`)
    if (e.href !== e.url) lines.push(`   ${e.href.startsWith('/') ? site.replace(/\/+$/, '') + e.href : e.href}`)
    lines.push('')
  })
  return lines.join('\n').trimEnd() + '\n'
}

/** The address a first-save sign-up carries: the page the reader is on, with src=save, so it is counted as a save's. */
export function saveSignupUrl(href: string) {
  try {
    const u = new URL(href)
    u.searchParams.delete('save')
    u.searchParams.set('src', 'save')
    u.hash = ''
    return u.href
  } catch {
    return href
  }
}

/** A card's story or piece, as it can be saved: a news story by its edition, a piece by its catalogue id. */
export function cardEntry(s: { item: Item; own?: { link: string; date: string; piece_id?: string } }, editionDate: string): Saveable | null {
  if (s.own) return pieceEntry({ piece_id: s.own.piece_id, link: s.own.link, title: s.item.headline, date: s.own.date })
  return storyEntry(editionDate, s.item)
}

/** A weekly card's story: the story in this edition when it carries it, else in the edition of the card's own date. */
export function weekEntry(snapshot: Pick<Snapshot, 'edition_date' | 'items'>, c: { story_id: string; date: string; headline: string; source: string; url: string }): Saveable | null {
  const item = snapshot.items.find((i) => i.id === c.story_id)
  if (item) return storyEntry(snapshot.edition_date, item)
  const id = storyId(c.date, c.story_id)
  return id ? { id, title: c.headline, source: c.source, url: c.url, date: c.date, href: c.url } : null
}
