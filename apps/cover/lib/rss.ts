import { https, isTimestamp } from './publication-data'
import { articles, articleTime, postKey } from './articles'
export { postKey } from './articles'
import { CONFIG } from './content'

export type Video = { url: string; id: string }
export type Post = {
  title: string
  link: string
  date: string
  blurb: string
  series?: string
  /** The post's own cover, as Substack holds it. */
  image?: string
  /** The video's length in seconds, as Substack holds it for a video post. */
  seconds?: number
  /** The piece's 16:9 cut on YouTube, from the content engine's catalogue. */
  video?: Video
  /** The piece's 9:16 cut on YouTube Shorts: always kept apart from the full video. */
  short?: Video
  /** The piece's id in the content engine's catalogue: what a save calls it (lib/saves.ts). */
  piece_id?: string
}

/** Raised when no source answered: the page keeps its last good version instead of rendering an empty newsstand. */
export class FeedUnavailable extends Error {}

const UA = { 'user-agent': 'makeyourmindup-cover' }
function tag(xml: string, name: string) {
  const m = new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`).exec(xml)
  if (!m) return ''
  return m[1].replace(/^<!\[CDATA\[/, '').replace(/\]\]>$/, '').trim()
}

const character = (code: number) => code >= 0 && code <= 0x10ffff ? String.fromCodePoint(code) : ''

function decode(s: string) {
  return s
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&#(\d+);/g, (_, n) => character(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => character(parseInt(n, 16)))
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;|&rsquo;|&lsquo;/g, "'")
    .replace(/&ldquo;|&rdquo;/g, '"')
    .replace(/&nbsp;/g, ' ')
    .trim()
}

/** Posts from Substack's archive, which holds every post's own cover (cover_image). The RSS enclosure does not: since
 *  24 October 2026 every piece goes out as a video post, and a video post's enclosure is its sound file. */
export function readArchive(raw: unknown): Post[] {
  const list = Array.isArray(raw) ? raw : (raw as { posts?: unknown })?.posts
  if (!Array.isArray(list)) throw new Error('archive: not a list of posts')
  return list.flatMap((p: Record<string, unknown>) => {
    if (!p || typeof p !== 'object') return []
    const link = p.canonical_url, date = p.post_date
    if (!https(link) || typeof p.title !== 'string' || !p.title.trim() || !isTimestamp(date)) return []
    const blurb = [p.subtitle, p.description].find(s => typeof s === 'string' && s.trim()) as string | undefined
    const seconds = typeof p.podcast_duration === 'number' && p.podcast_duration > 0 ? Math.round(p.podcast_duration) : undefined
    return [{ title: p.title.trim(), link, date, blurb: (blurb || '').trim(), image: https(p.cover_image) ? p.cover_image : undefined, ...(seconds ? { seconds } : {}) }]
  })
}

/** Posts from the RSS feed: the fallback when the archive does not answer. Only a picture is a cover. */
export function readRss(xml: string): Post[] {
  if (!xml.includes('<rss')) throw new Error('rss: not a feed')
  return xml.split('<item>').slice(1).map(chunk => chunk.split('</item>')[0]).map(item => {
    const enclosure = /<enclosure[^>]*url="([^"]+)"[^>]*type="image\//.exec(item) ?? /<enclosure[^>]*type="image\/[^"]*"[^>]*url="([^"]+)"/.exec(item)
    const stamp = articleTime(tag(item, 'pubDate'))
    const date = Number.isFinite(stamp) ? new Date(stamp).toISOString() : ''
    return { title: decode(tag(item, 'title')), link: decode(tag(item, 'link')), date, blurb: decode(tag(item, 'description')), image: https(enclosure?.[1]) ? enclosure[1] : undefined }
  })
}

type Entry = { piece_id?: string | null; article_url: string | null; series?: string | null; video: Video | null; short: Video | null }
/** The content engine's catalogue: each published piece's article address and its YouTube cuts. */
export function readCatalogue(raw: unknown): Map<string, Entry> {
  const out = new Map<string, Entry>()
  const entries = (raw as { ok?: boolean; entries?: unknown })?.ok === true ? (raw as { entries: unknown }).entries : null
  if (!Array.isArray(entries)) throw new Error('catalogue: not ok')
  for (const e of entries as Entry[]) if (https(e?.article_url)) out.set(postKey(e.article_url), e)
  return out
}

/** A catalogue piece id in the shape a save can carry, or nothing. */
export const pieceId = (raw: unknown) => typeof raw === 'string' && /^[a-z0-9][a-z0-9_-]{0,79}$/i.test(raw) ? raw.toLowerCase() : undefined

/** Which posts the newsstand shows: articles only, from the relaunch on, newest first, with their videos joined by address. */
export function select(posts: Post[], videos: Map<string, Entry>, limit: number): Post[] {
  return articles(posts)
    .slice(0, limit)
    .map(p => {
      const e = videos.get(postKey(p.link))
      return { ...p, ...(pieceId(e?.piece_id) ? { piece_id: pieceId(e?.piece_id) } : {}), ...(typeof e?.series === 'string' ? { series: e.series.replaceAll('_','.') } : {}), ...(e?.video && https(e.video.url) ? { video: e.video } : {}), ...(e?.short && https(e.short.url) ? { short: e.short } : {}) }
    })
}

// Limit the entire archive walk, including pagination and the one retry. Enrichment
// must not delay a complete issue for the sum of several separate provider timeouts.
async function getJson(url: string, budget: AbortSignal): Promise<unknown> {
  for (let attempt = 0; attempt < 2; attempt++) {
    budget.throwIfAborted()
    let res
    try {
      res = await fetch(url, {
        next: { revalidate: 900 }, headers: { ...UA, accept: 'application/json' },
        signal: AbortSignal.any([budget, AbortSignal.timeout(1100)]),
      })
    } catch {
      if (attempt) throw new FeedUnavailable('Catalogue connection failed')
    }
    if (res?.ok) return res.json()
    if (res && res.status < 500) break
    if (!attempt) await new Promise(resolve => setTimeout(resolve, 150))
  }
  throw new FeedUnavailable('Catalogue unavailable')
}

async function archivePosts(enough: number): Promise<Post[]> {
  const budget = AbortSignal.timeout(2500)
  const out: Post[] = []
  const seen = new Set<string>()
  let cursor = ''
  for (let page = 0; page < 6; page++) {
    try {
      const url = CONFIG.archiveApi + (cursor ? '&cursor=' + encodeURIComponent(cursor) : '')
      const raw = await getJson(url, budget) as { nextCursor?: string }
      out.push(...readArchive(raw))
      const next = raw?.nextCursor
      if (!next || typeof next !== 'string' || seen.has(next) || articles(out).length >= enough) break
      cursor = next
      seen.add(cursor)
    } catch (error) {
      if (!articles(out).length) throw error
      break
    }
  }
  if (!articles(out).length) throw new FeedUnavailable('Archive has no eligible pieces')
  return out
}

/** Published articles, enriched only when the catalogue answers. The server
 * can still use verified pieces from the same edition if both sources fail. */
export async function latestPosts(limit: number = CONFIG.latestCount): Promise<Post[]> {
  const catalogue = getJson(CONFIG.catalogueUrl, AbortSignal.timeout(2500))
    .then(readCatalogue).catch(() => new Map<string, Entry>())
  let posts: Post[]
  try {
    posts = await archivePosts(limit + 4)
  } catch {
    try {
      const res = await fetch(CONFIG.feedUrl, {
        next: { revalidate: 900 }, headers: UA, signal: AbortSignal.timeout(1100),
      })
      if (!res.ok) throw new FeedUnavailable('RSS unavailable')
      posts = readRss(await res.text())
    } catch {
      throw new FeedUnavailable('Newsstand unavailable')
    }
  }
  const out = select(posts, await catalogue, limit)
  if (!out.length) throw new FeedUnavailable('No eligible pieces')
  return out
}

/** The edition's own pieces with their summary and cover from Substack, joined by the post's address. The hub sends a
 *  piece with its title, address and videos but no summary or cover, and a card built from that alone showed an empty
 *  summary over a stock photo (3 Dec 2026: "so the mobile experience is just a headline, with an abstract question and
 *  some youtube comments?"). Only an empty summary or a missing cover is filled; everything the hub sent stays. */
export function withPosts<T extends { link: string; blurb: string; image?: string }>(pieces: T[], posts: Post[]): T[] {
  const byKey = new Map(articles(posts).map(p => [postKey(p.link), p]))
  return pieces.map(piece => {
    const post = byKey.get(postKey(piece.link))
    if (!post) return piece
    return {
      ...piece,
      blurb: piece.blurb.trim() ? piece.blurb : post.blurb,
      ...(piece.image || !post.image ? {} : { image: post.image }),
    }
  })
}
