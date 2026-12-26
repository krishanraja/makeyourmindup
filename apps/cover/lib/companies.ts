// The companies that keep coming up: the stories the daily editions have already printed, joined by who is in them.
//
// It writes no words and calls no model. Every story, question, quote and headline here was printed in an edition or
// arrived with one; this only gathers what each edition used to throw away the next morning. A company has a page once
// it is in MIN_STORIES different stories, so no page is ever one thin story. Pure, so it is tested without a network
// (tests/companies.test.ts); lib/company-pages.ts reads the editions.
import data from '../content/companies.json'
import { storyPath } from './desks'
import { bigMoves, type Item, type Sector, type Snapshot } from './hub'

export const COPY = data.copy
/** The fewest different stories that make a page. */
export const MIN_STORIES = 3
/** The most neighbours a map can hold and still be read on a 320 pixel phone. */
export const MAX_NEIGHBOURS = 8
const MAX_REPORTS = 4, QUOTES_A_REPORT = 2, MAX_MOVES = 5

export type CompanyStory = { date: string; item: Item }
export type Neighbour = { slug: string; name: string; shared: number }
/** One publisher's report, with the sentences in it that name the company. */
export type Report = { quotes: string[]; source: string; url: string; date: string; headline: string }
export type Move = { headline: string; source: string; url: string; date: string }
export type Company = {
  slug: string
  name: string
  stories: CompanyStory[]
  rooms: Sector[]
  /** Other companies with a page, by how many stories the two share. */
  neighbours: Neighbour[]
  reports: Report[]
  moves: Move[]
}
export type Companies = { since: string; companies: Company[] }

export const slugOf = (name: string) =>
  name.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
export const companyPath = (slug: string) => '/companies/' + slug
/** Whether a path is one of these pages. A slug with no page answers 404 on its own. */
export const companyPage = (path: string) => path === '/companies' || /^\/companies\/[a-z0-9]+(?:-[a-z0-9]+)*$/.test(path)
/** A line of copy with its {names} filled in. */
export const fill = (line: string, values: Record<string, string | number>) =>
  line.replace(/\{(\w+)\}/g, (whole, key: string) => key in values ? String(values[key]) : whole)

type Known = { name: string; aliases: string[]; hosts: string[] }
const known = data.companies as Known[]
// One company under several names is one company: "AWS" and "Amazon Web Services" are Amazon's stories.
const canonical = new Map(known.flatMap(c => [c.name, ...c.aliases].map(n => [n.toLowerCase(), c.name] as const)))
const hosts = new Map(known.flatMap(c => c.hosts.map(h => [h, c.name] as const)))

/** Every name a company is printed under, for finding it in a sentence. */
const namesOf = (name: string) => [name, ...(known.find(c => c.name === name)?.aliases ?? [])]
const mentions = (text: string, name: string) =>
  namesOf(name).some(n => new RegExp('(?<![\\p{L}\\p{N}-])' + n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\p{L}\\p{N}-])', 'u').test(text))

/** The companies in these editions, most stories first. Editions arrive newest first, as lib/published.ts reads them. */
export function companies(editions: Snapshot[]): Companies | null {
  if (!editions.length) return null
  const since = editions.reduce((day, e) => e.edition_date < day ? e.edition_date : day, editions[0].edition_date)

  // A story is carried forward on a thin day. Its newest printing is the one that holds any correction.
  const stories = new Map<string, CompanyStory>()
  for (const e of editions) for (const item of e.items) if (!stories.has(item.id)) stories.set(item.id, { date: e.edition_date, item })

  // One spelling a company: the first one seen, so "LANDR" and "Landr" are one, and an alias is its company.
  const spelling = new Map<string, string>()
  const nameOf = (raw: string) => {
    const name = canonical.get(raw.trim().toLowerCase()) ?? raw.trim()
    const slug = slugOf(name)
    if (slug && !spelling.has(slug)) spelling.set(slug, name)
    return slug
  }
  const cast = new Map([...stories.values()].map(s => [s, new Set(s.item.companies.map(nameOf).filter(Boolean))]))
  const by = new Map<string, CompanyStory[]>()
  for (const [story, slugs] of cast) for (const slug of slugs) by.set(slug, [...(by.get(slug) ?? []), story])
  const kept = new Set([...by].filter(([, list]) => list.length >= MIN_STORIES).map(([slug]) => slug))

  const reports = new Map<string, Report>()
  const moves = new Map<string, Move & { company: string }>()
  for (const e of editions) {
    for (const lane of e.trends) for (const t of lane.items) if (t.quotes && !reports.has(t.id)) {
      reports.set(t.id, { quotes: t.quotes, source: t.source, url: t.url, date: t.date, headline: t.headline })
    }
    for (const m of bigMoves(e)?.items ?? []) {
      const company = hosts.get(m.source)
      // The same page can change twice in a week under the same words. The newest change is the one worth opening.
      const key = company + '/' + m.headline
      if (company && (moves.get(key)?.date ?? '') < m.date) moves.set(key, { headline: m.headline, source: m.source, url: m.url, date: m.date, company })
    }
  }
  const newest = <T extends { date: string }>(list: T[]) => list.sort((a, b) => b.date.localeCompare(a.date))

  const out = [...kept].map((slug): Company => {
    const name = spelling.get(slug)!
    const list = by.get(slug)!.slice().sort((a, b) => b.item.date.localeCompare(a.item.date) || b.date.localeCompare(a.date))
    const shared = new Map<string, number>()
    for (const s of list) for (const other of cast.get(s)!) if (other !== slug && kept.has(other)) shared.set(other, (shared.get(other) ?? 0) + 1)
    return {
      slug, name, stories: list,
      rooms: [...new Set(list.map(s => s.item.subsector))],
      neighbours: [...shared].map(([s, n]) => ({ slug: s, name: spelling.get(s)!, shared: n }))
        .sort((a, b) => b.shared - a.shared || a.name.localeCompare(b.name)),
      reports: newest([...reports.values()].map(r => ({ ...r, quotes: r.quotes.filter(q => mentions(q, name)).slice(0, QUOTES_A_REPORT) })).filter(r => r.quotes.length)).slice(0, MAX_REPORTS),
      moves: newest([...moves.values()].filter(m => m.company === name)).slice(0, MAX_MOVES).map(({ company: _, ...m }) => m),
    }
  }).sort((a, b) => b.stories.length - a.stories.length || a.name.localeCompare(b.name))
  return { since, companies: out }
}

export const storyHref = (s: CompanyStory) => storyPath(s.date, s.item.id)

/** The phone's map: rows of two either side of a trunk, the company on a row of its own in the middle, and an odd name
 *  alone at the foot. `end` marks the outermost row of its half, where the trunk stops. */
export function rowsAround(n: number) {
  const pairs = Math.ceil(n / 2), above = Math.ceil(pairs / 2)
  return {
    middle: above + 1,
    seats: Array.from({ length: n }, (_, i) => {
      const pair = Math.floor(i / 2), up = pair < above
      return {
        row: up ? pair + 1 : pair + 2, half: up ? 'above' as const : 'below' as const, end: up ? pair === 0 : pair === pairs - 1,
        side: n % 2 && i === n - 1 ? 'alone' as const : i % 2 ? 'right' as const : 'left' as const,
      }
    }),
  }
}

/** The wide map: a ring, as a share of the map's box, most stories in common first from the left. */
export const ring = (n: number) => Array.from({ length: n }, (_, i) => {
  const turn = ((i / n) * 360 + 180 + (n > 2 && n % 2 === 0 ? 180 / n : 0)) * (Math.PI / 180)
  return { x: 50 + 38 * Math.cos(turn), y: 50 + 36 * Math.sin(turn) }
})
