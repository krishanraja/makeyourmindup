// The companies that keep coming up: the stories the daily editions have already carried, joined by who is in them.
//
// It writes no words and calls no model; it only gathers what each edition used to drop the next morning. Two rules keep
// a page honest. A story counts for a company only when the story's own words name it, so a reader never meets a card
// and wonders why it is there. And a company has a page only with MIN_STORIES of them, so no page is one thin story.
// Pure, so it is tested without a network (tests/companies.test.ts); lib/company-pages.ts reads the editions.
import data from '../content/companies.json'
import { desks, storyPath } from './desks'
import type { HubImage, Item, Sector, Snapshot, TrendStory } from './hub'
import type { Asks } from './own-answers'
import { threads } from './threads'

export const COPY = data.copy
/** The fewest different stories that make a page. */
export const MIN_STORIES = 3
/** The most neighbours a map can hold and still be read on a 320 pixel phone. */
export const MAX_NEIGHBOURS = 8
/** The lanes above the industries whose stories count too. The money lane is left out: much of it is share prices, which
 *  left the reader's path on 3 December 2026, and the big tech lane is headlines alone. */
const LANES = ['behaviour', 'technology']

export type Named = { slug: string; name: string }
export type CompanyStory = {
  id: string
  /** The photograph the story ran with. */
  photo?: HubImage
  /** The day the story is dated, and where its headline leads: the edition that ran it, or its publisher. */
  day: string
  href: string
  headline: string
  dek: string
  question?: string
  source: string
  url: string
  /** The industry page it belongs to; a story from a lane belongs to none. */
  room?: Sector
  /** Everyone else in the story, those with a page of their own first. */
  cast: (Named & { page: boolean })[]
}
export type Neighbour = Named & { shared: number }
export type Company = Named & { stories: CompanyStory[]; rooms: { room: Sector; stories: number }[]; neighbours: Neighbour[] }
/** `asks` holds every story's question, the companies in it that have a page, and the earlier questions it comes back to. */
export type Companies = { since: string; companies: Company[]; asks: Asks }

export const slugOf = (name: string) =>
  name.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
export const companyPath = (slug: string) => '/companies/' + slug
/** Whether a path is one of these pages. A slug with no page answers 404 on its own. */
export const companyPage = (path: string) => path === '/companies' || /^\/companies\/[a-z0-9]+(?:-[a-z0-9]+)*$/.test(path)
/** A line of copy with its {names} filled in. */
export const fill = (line: string, values: Record<string, string | number>) =>
  line.replace(/\{(\w+)\}/g, (whole, key: string) => key in values ? String(values[key]) : whole)

// One company under several names is one company: "AWS" and "Amazon Web Services" are Amazon's stories.
const known = data.companies as { name: string; aliases: string[] }[]
const canonical = new Map(known.flatMap(c => [c.name, ...c.aliases].map(n => [n.toLowerCase(), c.name] as const)))
const ordinary = new Set(data.ordinaryWords.map(slugOf))

/** Whether the words name the company, by any of its names, as a whole word in its own capitals. */
const names = (text: string, name: string) =>
  [name, ...(known.find(c => c.name === name)?.aliases ?? [])]
    .some(n => new RegExp('(?<![\\p{L}\\p{N}-])' + n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\p{L}\\p{N}-])', 'u').test(text))

/** What these pages need of an edition, and no more: it is a tenth of the size, and one is kept for every past day. */
export type Edition = { edition_date: string; items: Story[]; trends: { key: string; items: Lane[] }[] }
type Story = Pick<Item, 'id' | 'date' | 'subsector' | 'headline' | 'dek' | 'why' | 'question' | 'companies' | 'source' | 'url'> & Partial<Pick<Item, 'tickers' | 'image'>>
type Lane = Omit<TrendStory, 'why'>
/** A photograph of a place or a thing. A person's is shown only where the edition has checked who it is. */
const placed = (image?: HubImage | null) => !!image?.url && image.kind !== 'person'
/** What a page needs of it: the file, and who to credit. */
const photoOf = ({ kind, url, credit, file_page }: HubImage): HubImage => ({ kind, url, ...(credit && { credit }), ...(file_page && { file_page }) })
export const trimmed = (e: Snapshot): Edition => ({
  edition_date: e.edition_date,
  items: e.items.map(({ id, date, subsector, headline, dek, why, question, companies, source, url, tickers, image }) => ({ id, date, subsector, headline, dek, why, question, companies, source, url, ...(tickers.length && { tickers }), ...(placed(image) && { image: photoOf(image!) }) })),
  trends: e.trends.filter(t => LANES.includes(t.key)).map(t => ({ key: t.key, items: t.items.map(({ id, date, source, url, headline, dek }) => ({ id, date, source, url, headline, dek })) })),
})

type Raw = { id: string; date: string; edition: string; words: string; lane?: Lane; item?: Story }

/** The companies in these editions, most stories first. Editions arrive newest first, as lib/published.ts reads them. */
export function companies(editions: Edition[]): Companies | null {
  if (!editions.length) return null
  // A story is carried forward on a thin day. Its newest printing is the one that holds any correction.
  const all = new Map<string, Raw>()
  for (const e of editions) {
    for (const item of e.items) if (!all.has(item.id)) all.set(item.id, { id: item.id, date: item.date, edition: e.edition_date, item, words: [item.headline, item.dek, item.why, item.question ?? ''].join(' ') })
    for (const lane of e.trends) if (LANES.includes(lane.key)) for (const s of lane.items) if (!all.has(s.id)) all.set(s.id, { id: s.id, date: s.date, edition: e.edition_date, lane: s, words: s.headline })
  }
  const list = [...all.values()]
  const since = list.reduce((day, s) => s.date < day ? s.date : day, editions[0].edition_date)

  // One spelling a company: the first one seen, so "LANDR" and "Landr" are one, and an alias is its company.
  const spelling = new Map<string, string>()
  const slugFor = (raw: string) => {
    const name = canonical.get(raw.trim().toLowerCase()) ?? raw.trim(), slug = slugOf(name)
    if (slug && !spelling.has(slug)) spelling.set(slug, name)
    return slug
  }
  // An industry story arrives with the companies in it. A lane story arrives with none, so it is joined by its headline,
  // and never on a name that is also an ordinary word.
  const cast = new Map(list.map(s => [s, new Set((s.item?.companies ?? []).map(slugFor).filter(Boolean))]))
  for (const s of list) if (s.lane) for (const [slug, name] of spelling) if (!ordinary.has(slug) && names(s.words, name)) cast.get(s)!.add(slug)
  const by = new Map<string, Raw[]>()
  for (const [s, slugs] of cast) for (const slug of slugs) if (names(s.words, spelling.get(slug)!)) by.set(slug, [...(by.get(slug) ?? []), s])
  const kept = new Set([...by].filter(([, stories]) => stories.length >= MIN_STORIES).map(([slug]) => slug))

  const out = [...kept].map((slug): Company => {
    const stories = by.get(slug)!.slice().sort((a, b) => b.date.localeCompare(a.date) || b.edition.localeCompare(a.edition)).map((s): CompanyStory => {
      const story = s.item ?? s.lane!
      return {
        id: s.id, day: s.date, href: s.item ? storyPath(s.edition, s.id) : story.url, headline: story.headline, dek: story.dek, source: story.source, url: story.url,
        ...(s.item?.question && { question: s.item.question }), ...(s.item && { room: s.item.subsector }), ...(placed(s.item?.image) && { photo: photoOf(s.item!.image!) }),
        cast: [...cast.get(s)!].filter(other => other !== slug).map(other => ({ slug: other, name: spelling.get(other)!, page: kept.has(other) })).sort((a, b) => Number(b.page) - Number(a.page)),
      }
    })
    const shared = new Map<string, number>(), rooms = new Map<Sector, number>()
    for (const s of stories) {
      for (const other of s.cast) if (other.page) shared.set(other.slug, (shared.get(other.slug) ?? 0) + 1)
      if (s.room) rooms.set(s.room, (rooms.get(s.room) ?? 0) + 1)
    }
    return {
      slug, name: spelling.get(slug)!, stories, rooms: [...rooms].map(([room, n]) => ({ room, stories: n })),
      neighbours: [...shared].map(([other, n]) => ({ slug: other, name: spelling.get(other)!, shared: n })).sort((a, b) => b.shared - a.shared || a.name.localeCompare(b.name)),
    }
  }).sort((a, b) => b.stories.length - a.stories.length || a.name.localeCompare(b.name))
  // A question can only be answered by a reader who meets it, so a story without one is left out.
  const asked = list.flatMap(s => s.item?.question ? [{ raw: s, id: s.id, date: s.date, edition: s.edition, item: s.item, question: s.item.question }] : [])
  const earlier = threads(asked.map(s => ({ id: s.id, day: s.date, room: s.item.subsector, companies: cast.get(s.raw)!, names: s.item.companies, text: s.item.headline + ' ' + s.item.dek, question: s.question })))
  const asks: Asks = Object.fromEntries(asked.map(s => [s.id, {
    q: s.question, h: s.item.headline, href: storyPath(s.edition, s.id), day: s.date, earlier: earlier.get(s.id) ?? [],
    cast: [...cast.get(s.raw)!].filter(slug => kept.has(slug)).map(slug => ({ slug, name: spelling.get(slug)! })),
  }]))
  return { since, companies: out, asks }
}

/** The companies that keep coming up in one industry: two or more stories there, most first. */
export const inRoom = (all: Companies | null, room: Sector): Named[] =>
  (all?.companies ?? []).map(c => ({ slug: c.slug, name: c.name, n: c.rooms.find(r => r.room === room)?.stories ?? 0 }))
    .filter(c => c.n >= 2).sort((a, b) => b.n - a.n).map(({ slug, name }) => ({ slug, name }))
export const roomLabel = (room: Sector) => desks[room]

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
