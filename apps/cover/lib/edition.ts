import notes from '../content/edition-notes.json'
import type { Desk, HubImage, Item, Piece, Sector, Snapshot, Voice } from './hub'
import { pieceKey } from './hub'
import { joinLabels } from './my-desks'

export type Treatment = 'number' | 'quote' | 'portrait' | 'evidence' | 'photo' | 'type'
type Material = {
  number?: { fig: string; sup: string; unit: string; sub?: string; subLabel?: string }
  quote?: { q: string; att: string }
  evidence?: string
}
type Thing = { id: string; sub: string; why: string }
type Cut = {
  lead: { id: string; why: string }
  things: Thing[]
  behind: Record<'paid' | 'real', [string, string[]]>
}
export type Story = {
  item: Item
  why: string
  sub: string
  art: HubImage | null
  portrait: HubImage | null
  material: Material
  /** Set when the story is one of the publication's own pieces: its Substack address, its date, the label its card
   *  carries (the industry it is about, else "In depth") and its cover. */
  own?: { link: string; date: string; label: string; image?: string; cover?: boolean; piece_id?: string }
}

function portraitSubject(photo: HubImage, content: string) {
  if (photo.name) return photo.name
  if (!photo.file_page) return undefined
  // The wire format supplies a Commons file page but need not name its subject separately.
  try {
    const filename = decodeURIComponent(new URL(photo.file_page).pathname).replaceAll('_', ' ')
    const names = content.match(/\b\p{Lu}[\p{L}'’.-]*(?: \p{Lu}[\p{L}'’.-]*)+\b/gu) || []
    return names.map(n => n.replace(/['’]s$/, '')).find(n => filename.includes(n))
  } catch {
    return undefined
  }
}

export function story(item: Item, fixture: boolean, why = item.why, sub = ''): Story {
  const art = item.image?.kind !== 'person' ? item.image : null
  const portrait = fixture ? (notes.portraits as unknown as Record<string, HubImage>)[item.id] : item.image
  const content = item.headline + ' ' + item.dek
  // A live portrait needs an explicit subject in the story. Withhold ambiguous and adverse pairings.
  const adverse =
    /accus|alleg|scrap(?:e|ing)|lawsuit|\bsu(?:e[ds]?|ing)\b|fraud|investigat|infring|complaint|misconduct/i.test(
      content,
    )
  const subject = portrait && portraitSubject(portrait, content)
  const own =
    portrait?.kind === 'person' &&
    portrait.credit &&
    portrait.file_page &&
    (fixture || !adverse) &&
    (fixture || (subject && content.toLowerCase().includes(subject.toLowerCase())))
  const quote = content.match(/(?:^|\s)['"“‘](.{2,100}?)[’”"'](?:[., ]|$)/)?.[1]
  const number = item.headline.match(/(?:[$£€])?\b\d[\d,.]*(?:%| million| billion)?\b/)
  const material = (fixture && (notes.material as Record<string, Material>)[item.id]) || {
    number: number ? { fig: number[0], sup: '', unit: item.headline } : undefined,
    quote: quote ? { q: quote, att: item.dek } : undefined,
    evidence: item.dek.split(/(?<=[.!?])\s/)[0],
  }
  return {
    item,
    why,
    sub,
    art,
    portrait: own ? { ...portrait, name: subject || portrait.name } : null,
    material,
  }
}

/** The desks a cut is for, read as one list: "all" (or nothing) means every industry, otherwise known desks each once. */
function deskList(desk: Desk | readonly Desk[]): Sector[] {
  const list = (Array.isArray(desk) ? desk : [desk]) as Desk[]
  if (list.includes('all')) return []
  return list.filter((d, i): d is Sector => d !== 'all' && list.indexOf(d) === i)
}

/**
 * Today's three for one desk, several desks (Build 6, up to three) or all of them. One desk keeps the edition's own cut.
 * Several desks take turns in the order the reader chose them, each desk's best story first, so the first desk leads
 * and the others each get a place before any desk gets a second; the other industries follow.
 */
export function recut(snapshot: Snapshot, desk: Desk | readonly Desk[], fixture = false) {
  const list = deskList(desk)
  const rooms = list.flatMap((k) => snapshot.subsectors.filter((s) => s.key === k))
  const room = rooms.length === 1 ? rooms[0] : undefined
  const single = list.length === 1 ? list[0] : undefined
  const cut = fixture && list.length < 2 ? (notes.cuts as unknown as Record<Desk, Cut>)[single ?? 'all'] : undefined
  const items = snapshot.items
  const ranked = (pool: Item[]) =>
    [...pool].sort((a, b) => (b.curation ?? 0) - (a.curation ?? 0) || b.coverage - a.coverage || b.date.localeCompare(a.date))
  const mine = (n: Item) => list.includes(n.subsector)
  const scoped = rooms.length ? items.filter(mine) : items
  let ordered: Item[]
  if (rooms.length > 1) {
    const lanes = list.map((k) => ranked(items.filter((n) => n.subsector === k)))
    const turns: Item[] = []
    for (let i = 0; lanes.some((l) => i < l.length); i++) for (const l of lanes) if (l[i]) turns.push(l[i])
    ordered = turns.concat(ranked(items.filter((n) => !mine(n))))
  } else ordered = ranked(scoped).concat(rooms.length ? ranked(items.filter((n) => !mine(n))) : [])
  const first = items.find((n) => n.id === cut?.lead.id) || ordered[0]
  const lead = story(first, fixture, cut?.lead.why)
  const things = cut
    ? cut.things.flatMap((t) => {
        const n = items.find((n) => n.id === t.id)
        return n ? [story(n, fixture, t.why, t.sub)] : []
      })
    : ordered
        .filter((n) => n.id !== first.id)
        .slice(0, 3)
        .map((n) => story(n, false))
  const label = rooms.length ? joinLabels(rooms.map((r) => r.label)) : 'All of it'
  const whyIn = rooms.length
    ? 'in ' + label.toLowerCase().replaceAll('&', 'and').replaceAll('tv', 'TV')
    : 'across the creative industries'
  return { lead, things, scoped, label, whyIn, room, rooms, behind: cut?.behind }
}

// Search at most three slots. Reject reused URLs as well as reused treatments.
// A labelled excerpt from our own summary can fill a quote slot on a text-only day.
export function assign(stories: Story[], reserved: (string | undefined)[] = []): Treatment[] {
  const choices = stories.map((s) => {
    const list: Treatment[] = []
    if (s.material.number) list.push('number')
    if (s.material.quote) list.push('quote')
    if (s.portrait && !reserved.includes(s.portrait.url)) list.push('portrait')
    const document = /court|sue|rule|licens|deal|settlement|scraped/i.test(s.item.headline + ' ' + s.item.dek)
    if (document && s.material.evidence) list.push('evidence')
    if (s.art && !reserved.includes(s.art.url)) list.push('photo')
    if (!list.includes('evidence') && s.material.evidence) list.push('evidence')
    list.push('type')
    if (!list.includes('evidence')) list.push('evidence')
    if (!list.includes('quote')) list.push('quote')
    return list
  })
  let best: Treatment[] = [],
    cost = Infinity
  function visit(picks: Treatment[], used: (string | undefined)[], rank: number) {
    if (picks.length === stories.length) {
      for (const t of ['portrait', 'photo'] as const)
        if (!picks.includes(t) && choices.some((c) => c.includes(t))) rank += 2.5
      if (rank < cost) {
        best = picks
        cost = rank
      }
      return
    }
    const i = picks.length,
      s = stories[i]
    choices[i].forEach((t, j) => {
      const url = t === 'portrait' ? s.portrait?.url : t === 'photo' ? s.art?.url : undefined
      if (picks.includes(t) || (url && used.includes(url))) return
      visit(
        [...picks, t],
        url ? [...used, url] : used,
        rank + j + (t === 'quote' && !s.material.quote ? 8 : 0),
      )
    })
  }
  visit([], reserved, 0)
  return best
}

/** What Ask needs from a story: enough to match a question and cite the source, nothing else, so a week of them is
 *  small enough to send with the page. */
export type AskItem = Pick<Item, 'id' | 'url' | 'source' | 'headline' | 'dek' | 'why' | 'companies' | 'tickers' | 'date' | 'subsector'>
type Answer<T extends AskItem = Item> = { text: string; item: T }
type Suggested = { q: string; lines: string[][] }
export function suggestions(items: readonly AskItem[], desk: Desk, fixture: boolean): string[] {
  const canned = fixture && (notes.ask as Record<string, Suggested[]>)[desk]
  return canned
    ? canned.map((a) => a.q)
    : items.slice(0, 2).map((n) => 'What happened with ' + (n.companies[0] || n.source) + '?')
}

/** How far back Ask about this week reads. */
export const ASK_DAYS = 7

/**
 * The stories Ask about this week answers from (Build 6): every edition dated in the seven days up to and including
 * `ref`, newest first, each story once (a story carried into a second edition keeps its newest date), cut to the fields
 * Ask reads. No model call: answer() matches words against these and cites each line.
 */
export function weekItems(editions: readonly Snapshot[], ref: string, days = ASK_DAYS): AskItem[] {
  const end = Date.parse(ref + 'T00:00:00Z'),
    start = end - (days - 1) * 864e5
  const seen = new Set<string>(),
    out: AskItem[] = []
  const dated = [...editions]
    .filter((s) => {
      const t = Date.parse(s.edition_date + 'T00:00:00Z')
      return Number.isFinite(t) && t >= start && t <= end
    })
    .sort((a, b) => b.edition_date.localeCompare(a.edition_date))
  for (const s of dated)
    for (const n of s.items) {
      if (seen.has(n.url)) continue
      seen.add(n.url)
      out.push({ id: n.id, url: n.url, source: n.source, headline: n.headline, dek: n.dek, why: n.why, companies: n.companies,
        tickers: n.tickers, date: n.date, subsector: n.subsector })
    }
  return out
}
export function answer<T extends AskItem>(items: readonly T[], desk: Desk, question: string, fixture = false): Answer<T>[] {
  const canned = fixture && (notes.ask as Record<string, Suggested[]>)[desk]?.find((a) => a.q === question)
  if (canned)
    return canned.lines.flatMap(([text, id]) => {
      const item = items.find((n) => n.id === id)
      return item ? [{ text, item }] : []
    })
  const stop = new Set(
    'what who why how where when tell about with have does did today latest happened that their this from paid edition getting stories week weeks'.split(
      ' ',
    ),
  )
  const tokens = (s: string) =>
    s
      .toLowerCase()
      .match(/[a-z0-9]+/g)
      ?.filter((w) => w.length > 1 && !stop.has(w)) || []
  const words = new Set(tokens(question))
  return items
    .map((item) => {
      const hay = new Set(
        tokens([item.headline, item.dek, item.why, ...item.companies, ...item.tickers].join(' ')),
      )
      const hits = [...words].filter((w) => hay.has(w)).length
      return { item, hits }
    })
    .filter((x) => x.hits > 0 && x.hits >= Math.ceil(words.size / 2))
    .sort((a, b) => b.hits - a.hits)
    .slice(0, 3)
    .map(({ item }) => ({ item, text: item.dek }))
}


/* One of the publication's own pieces among the three stories (Krish, 2 Dec 2026: "ensure a substack piece ALWAYS features
   within the top 3, but the substack pieces and external pieces feel like they are interwoven in to the same
   experience"). The three are two news stories and one piece, in the same card. A piece published in the last three days
   leads; otherwise the piece closest to today's stories takes second place, and with nothing close the pieces take turns
   by day, so a returning reader meets a different one. */
export type OwnPiece = { link: string; title: string; date: string; blurb: string; image?: string; question?: string; voices?: Voice[]; piece_id?: string }
const STOP = new Set('about after again also because been before being both from have here into just like more most much only other over said says some such than that their them then there these they this those through very what when where which while will with would your'.split(' '))
const stem = (w: string) => w.replace(/(?:ing|ers|er|ed|es|s)$/, '')
const words = (t: string) => new Set(t.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter((w) => w.length > 3 && !STOP.has(w)).map(stem))
const SECTOR_WORDS: [Sector, RegExp][] = [
  ['music', /\b(?:music|musicians?|songs?|albums?|tracks?|record labels?|spotify|dj|grammys?|singers?)\b/i],
  ['film_tv', /\b(?:films?|movies?|tv|television|netflix|disney|hollywood|actors?|dubbing|cinema)\b/i],
  ['gaming', /\b(?:games?|gaming|gamers?|roblox|nintendo|esports?)\b/i],
  ['sport', /\b(?:sports?|football|clubs?|leagues?|athletes?|fifa|nba|nfl)\b/i],
  ['publishing_media', /\b(?:news|publishers?|publishing|books?|journalis\w*|newspapers?)\b/i],
  ['art_design', /\b(?:art|design|designers?|figma|adobe|galler(?:y|ies)|illustrat\w*)\b/i],
]
export function pieceSector(text: string): Sector | null {
  return SECTOR_WORDS.find(([, re]) => re.test(text))?.[0] ?? null
}

export function pickPiece(pieces: OwnPiece[], items: Item[], edition: string): { piece: OwnPiece; at: number } | null {
  if (!pieces.length) return null
  const day = Date.parse(edition + 'T12:00:00Z')
  const fresh = pieces.find((p) => Number.isFinite(Date.parse(p.date)) && day - Date.parse(p.date) <= 3 * 864e5 && Date.parse(p.date) - day < 864e5)
  if (fresh) return { piece: fresh, at: 0 }
  const top = items.slice(0, 6)
  const today = words(top.map((i) => i.headline + ' ' + i.dek + ' ' + (i.question || '')).join(' '))
  const rooms = new Set(top.map((i) => i.subsector))
  let best: OwnPiece | null = null,
    score = 0
  for (const p of pieces) {
    const text = p.title + ' ' + p.blurb
    // Related means about one of today's industries first; shared words only rank the related pieces.
    const sector = pieceSector(text)
    if (!sector || !rooms.has(sector)) continue
    const s = 1 + [...words(text)].filter((w) => today.has(w)).length
    if (s > score) {
      score = s
      best = p
    }
  }
  if (best && score >= 2) return { piece: best, at: 1 }
  return { piece: pieces[Math.floor(day / 864e5) % pieces.length], at: 1 }
}

export function pieceStory(p: OwnPiece, labels: Partial<Record<Sector, string>>): Story {
  const sector = pieceSector(p.title + ' ' + p.blurb)
  const item: Item = {
    id: 'piece-' + (p.link.split('/').filter(Boolean).pop() || 'latest').replace(/[^a-z0-9-]/gi, '').slice(0, 80),
    subsector: sector ?? 'publishing_media',
    date: p.date.slice(0, 10),
    source: 'makeyourmindup',
    url: p.link,
    headline: p.title,
    dek: p.blurb,
    why: '',
    companies: [],
    tickers: [],
    coverage: 1,
    image: null,
    ...(p.question ? { question: p.question } : {}),
    ...(p.voices ? { voices: p.voices } : {}),
  }
  return {
    item,
    why: '',
    sub: '',
    art: p.image ? { kind: 'generated', url: p.image } : null,
    portrait: null,
    material: { evidence: p.blurb },
    // A piece's picture is its Substack cover: artwork with its words in it, shown whole, never cropped like a photograph.
    own: { link: p.link, date: p.date, label: (sector && labels[sector]) || 'In depth', image: p.image, cover: !!p.image, ...(p.piece_id ? { piece_id: p.piece_id } : {}) },
  }
}

/** Today's three with the piece in its place: two news stories and one piece. */
export function withPiece(news: Story[], own: { story: Story; at: number } | null) {
  if (!own) return news.slice(0, 3)
  const two = news.filter((s) => s.item.url !== own.story.item.url).slice(0, 2)
  two.splice(Math.min(own.at, two.length), 0, own.story)
  return two
}

/** The piece for today's three, from the latest pieces and the edition's stories, with its question when content-engine
 *  has written one. Serialisable, so the page picks once and the client builds the card in the reader's industry cut. */
export function ownPick(pieces: Piece[], snapshot: Snapshot): { piece: OwnPiece; at: number } | null {
  const list = pieces.map((p) => ({ link: p.link, title: p.title, date: p.date, blurb: p.blurb, image: p.image, ...(p.piece_id ? { piece_id: p.piece_id } : {}),
    ...(snapshot.piece_questions?.[pieceKey(p.link)] ? { question: snapshot.piece_questions[pieceKey(p.link)] } : {}),
    ...(snapshot.piece_voices?.[pieceKey(p.link)] ? { voices: snapshot.piece_voices[pieceKey(p.link)] } : {}) }))
  return pickPiece(list, snapshot.items, snapshot.edition_date)
}
