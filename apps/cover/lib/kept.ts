// What a save id stands for today, found in what the site already publishes. The site reads it when a Save link in Brain
// Food lands, and CTRL reads it for the companies and numbers a person keeps, so a kept company goes on bringing its
// newest stories into their Brain with nobody pressing anything. Public facts only, and nothing here knows who asked.
import { companyPages } from './company-pages'
import { companyPath, type Companies } from './companies'
import { CONFIG } from './content'
import type { Item, Snapshot } from './hub'
import { numberPages } from './number-pages'
import { written } from './number-format'
import { newest, numberPath, says, type Measured } from './numbers'
import { archiveDates, datedEdition, latestEdition, recentEditions } from './published'
import { latestPosts, type Post } from './rss'
import { ofPiece, ofStory, saveRef, type Kind, type Saveable } from './saves'

/** Enough to list what a person kept; CTRL sends fewer. */
export const MOST_AT_ONCE = 50
/** The newest stories a kept company brings each time it is read. */
const NEWEST = 5
export type Kept = Saveable & { kind: Kind; /** What it says, in the site's own words. */ says: string; stories?: { id: string | null; title: string; by: string; url: string; day: string; says: string }[] }

const absolute = (href: string) => href.startsWith('/') ? CONFIG.siteUrl + href : href
type From = {
  /** The days that have an edition, so nobody can make the site read a day that never was. */
  days: () => Promise<string[] | null>; edition: (day: string) => Promise<Snapshot | null>; recent: () => Promise<Snapshot[]>
  /** `whole` is false when one of the places a piece is listed did not answer. */
  pieces: () => Promise<{ list: Post[]; whole: boolean }>; companies: () => Promise<Companies | null>; numbers: () => Promise<Measured[] | null>
}
const site: From = {
  days: () => archiveDates(), edition: day => datedEdition(day), recent: () => recentEditions(),
  // A piece carries its id only once the catalogue has answered, so the newest posts are joined with the edition's own.
  pieces: async () => { const [posts, e] = await Promise.all([latestPosts(40).catch(() => null), latestEdition().catch(() => null)]); return { list: [...(posts ?? []), ...(e?.pieces ?? [])], whole: !!posts && !!e } },
  companies: companyPages, numbers: numberPages,
}

/** Each id with what it stands for. An id nothing answers to is left out; a source that is down is named, never guessed at. */
export async function kept(raw: readonly unknown[], from: From = site): Promise<{ items: Kept[]; down: Kind[] }> {
  const refs = [...new Map(raw.flatMap(r => { const ref = saveRef(r); return ref ? [[ref.id, ref] as const] : [] })).values()].slice(0, MOST_AT_ONCE)
  const down = new Set<Kind>()
  /** Every kind is read once, and only when something of that kind was asked for. */
  const once = <T>(kind: Kind, read: () => Promise<T | null>) => refs.some(r => r.kind === kind) ? read().then(x => { if (x === null) down.add(kind); return x }, () => { down.add(kind); return null }) : null
  const [days, pieces, companies, numbers] = await Promise.all([once('story', from.days), once('piece', from.pieces), once('company', from.companies), once('number', from.numbers)])
  let recent: Promise<Snapshot[]> | undefined
  const items = await Promise.all(refs.map(async (ref): Promise<Kept | null> => {
    if (ref.kind === 'story') {
      if (!days) return null
      try {
        const own = days.includes(ref.day!) ? await from.edition(ref.day!) : null, at = (e: Snapshot | null) => e?.items.find(i => i.id === ref.key)
        // A weekly card can name a story by the day its source ran it, so a story its own edition has not got is looked for nearby.
        const e = at(own) ? own : (await (recent ??= from.recent())).find(at) ?? null, i: Item | undefined = at(e)
        const s = e && i ? ofStory(e.edition_date, i) : null
        return s && { ...s, id: ref.id, kind: 'story', href: absolute(s.href), says: i!.dek }
      } catch { down.add('story'); return null }
    }
    if (ref.kind === 'piece') {
      const p = pieces?.list.find(x => x.piece_id === ref.key), s = p && ofPiece(p)
      if (!s && pieces && !pieces.whole) down.add('piece')
      return s ? { ...s, kind: 'piece', says: p.blurb } : null
    }
    if (ref.kind === 'company') {
      const c = companies?.companies.find(x => x.slug === ref.key)
      return c ? { id: ref.id, kind: 'company', title: c.name, by: 'makeyourmindup', href: absolute(companyPath(c.slug)), day: c.stories[0]?.day, says: c.stories.slice(0, 3).map(s => s.headline.replace(/[.?!]?$/, m => m || '.')).join(' '),
        stories: c.stories.slice(0, NEWEST).map(s => { const ran = /^\/edition\/(\d{4}-\d{2}-\d{2})#/.exec(s.href); return { id: ran ? `story:${ran[1]}/${s.id}` : null, title: s.headline, by: s.source, url: s.url, day: s.day, says: s.dek } }) } : null
    }
    const n = numbers?.find(x => x.slug === ref.key)
    return n ? { id: ref.id, kind: 'number', title: n.question, by: n.producer, href: absolute(numberPath(n.slug)), url: n.url, day: newest(n), fig: written(n.lines[0].now, n.unit), says: says(n) } : null
  }))
  return { items: items.filter(i => i !== null), down: [...down] }
}
