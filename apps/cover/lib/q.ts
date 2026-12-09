// The week's question card (Build 5 of the plan approved on 8 Dec 2026): makeyourmindup.ai/q, and each week's own
// /q/<date>. One link for every social bio, the video close and the weekly LinkedIn post: the week's Brain Food
// question above its three stories, each with Save, and the sign-up, on one phone screen. Arrivals count q_open by
// from (lib/utm.ts), a sign-up there counts signup with src=q. The page is noindex and kept out of the sitemap.
//
// The question is Brain Food's own: format 2's thread question (content-engine config/weekly-edition.json, words.thread),
// which growth types into the Substack post as the first heading that ends in a question mark (growth-makeyourmindup
// jobs/edition.md, step 5). The cover reads it from that post, because the edition package never leaves content-engine
// and Growth. With no Brain Food sent in the week, or a post it cannot read, the daily edition's own question stands in.
import { CONFIG } from './content'
import { pageMeta, publication } from './discovery'
import { pieceStory, recut, ownPick, withPiece, type Story } from './edition'
import { cache } from 'react'
import { fixturePieces, loadEdition, type Piece, type Snapshot } from './hub'
import { archiveDates, datedEdition } from './published'
import { decode, latestPosts, readArchive, withPosts, type Post } from './rss'
import { BRAIN_FOOD_PREFIX, archiveUrl } from './sending'
import { qPath, qUrl } from './utm'

/** The longest question content-engine lets through (config/weekly-edition.json words.thread.question_max_chars). */
export const QUESTION_MAX = 110
/** A week's card reads the Brain Food sent in the 7 days up to its date, the same age the send gate allows. */
export const WEEK_DAYS = 7
const DAY = 86_400_000

export const dayOf = (d: Date) => d.toISOString().slice(0, 10)
const addDays = (day: string, n: number) => dayOf(new Date(Date.parse(day + 'T00:00:00Z') + n * DAY))
const realDay = (d: unknown): d is string =>
  typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(d + 'T00:00:00Z')) && dayOf(new Date(d + 'T00:00:00Z')) === d

/** A question as the card shows it: one line of plain text that ends in a question mark, no longer than the edition's. */
export function asQuestion(raw: unknown): string | null {
  if (typeof raw !== 'string') return null
  const t = raw.replace(/\s+/g, ' ').trim()
  return t.length >= 8 && t.length <= QUESTION_MAX && t.endsWith('?') && !/[<>]/.test(t) ? t : null
}

/** The thread question in a Brain Food post's body: the first heading that is a question. "In this edition" and the
 *  section heads are not questions, and the thread comes before the news groups, whose heads are. */
export function threadQuestion(html: unknown): string | null {
  if (typeof html !== 'string') return null
  for (const m of html.matchAll(/<h([1-4])\b[^>]*>([\s\S]*?)<\/h\1>/gi)) {
    const q = asQuestion(decode(m[2]))
    if (q) return q
  }
  return null
}

/** The subject after "Brain Food: ", when the subject is itself the question. */
export function subjectQuestion(title: string): string | null {
  return title.startsWith(BRAIN_FOOD_PREFIX) ? asQuestion(title.slice(BRAIN_FOOD_PREFIX.length)) : null
}

/** The newest Brain Food post sent in the week up to and including `week` (UTC days), or null. */
export function brainFoodIn(posts: readonly Post[], week: string): Post | null {
  if (!realDay(week)) return null
  const from = addDays(week, -(WEEK_DAYS - 1))
  return (
    posts
      .filter((p) => p.title.startsWith(BRAIN_FOOD_PREFIX))
      .filter((p) => {
        const d = Number.isNaN(Date.parse(p.date)) ? '' : dayOf(new Date(p.date))
        return d >= from && d <= week
      })
      .sort((a, b) => Date.parse(b.date) - Date.parse(a.date))[0] ?? null
  )
}

/** A Substack post's slug, from its address (/p/<slug>). */
export const postSlug = (link: string) => /\/p\/([a-z0-9][a-z0-9-]{0,200})(?:[/?#]|$)/i.exec(link)?.[1] ?? null

export type BrainFood = { question: string; link: string; date: string }

/** The week's Brain Food question, read live from Substack: the archive for the post, then the post for its thread
 *  question, else its subject when that is the question. Anything unread is null, and the card falls back. */
export async function readBrainFood(week: string, fetcher: typeof fetch = fetch): Promise<BrainFood | null> {
  const get = async (url: string) => {
    const res = await fetcher(url, {
      next: { revalidate: 900 },
      headers: { 'user-agent': 'makeyourmindup-cover', accept: 'application/json' },
      signal: AbortSignal.timeout(8000),
    } as RequestInit)
    if (!res.ok) throw new Error(`${url}: ${res.status}`)
    return res.json()
  }
  try {
    const post = brainFoodIn(readArchive(await get(archiveUrl())), week)
    if (!post) return null
    const slug = postSlug(post.link)
    let question: string | null = null
    if (slug) {
      try {
        question = threadQuestion(((await get(`${CONFIG.substackUrl}/api/v1/posts/${slug}`)) as { body_html?: unknown })?.body_html)
      } catch {}
    }
    question ??= subjectQuestion(post.title)
    return question ? { question, link: post.link, date: post.date } : null
  } catch {
    return null
  }
}

export type WeekQuestion = { text: string; source: 'brain-food' | 'edition'; link?: string }

/** Brain Food's question when there is one, else the first of the three stories' own questions (the Edition's
 *  question), else nothing: the card then leads with its plain heading. */
export function weekQuestion(bf: BrainFood | null, three: readonly Story[]): WeekQuestion | null {
  const own = bf && asQuestion(bf.question)
  if (own) return { text: own, source: 'brain-food', link: bf.link }
  for (const s of three) {
    const q = asQuestion(s.item.question)
    if (q) return { text: q, source: 'edition' }
  }
  return null
}

/** The daily edition a week's card shows: the newest published on or before its date, in the same 7 days. */
export function editionFor(dates: readonly string[], week: string): string | null {
  if (!realDay(week)) return null
  const from = addDays(week, -(WEEK_DAYS - 1))
  return [...dates].filter(realDay).sort().reverse().find((d) => d <= week && d >= from) ?? null
}

/** The three the card shows: the edition's three as the front page cuts them, its own piece in its place. */
export function qThree(snapshot: Snapshot, pieces: Piece[], isFixture = false): Story[] {
  const cut = recut(snapshot, 'all', isFixture)
  const labels = Object.fromEntries(snapshot.subsectors.map((r) => [r.key, r.label]))
  const own = ownPick(pieces, snapshot)
  return withPiece([cut.lead, ...cut.things], own ? { story: pieceStory(own.piece, labels), at: own.at } : null)
}

/** The share image's words (lib/share-card.tsx): the question, else the lead story. */
export function qCardText(question: WeekQuestion | null, three: readonly Story[], heading: string) {
  return { label: 'Brain Food / ' + heading, title: heading, headline: question?.text, dek: three[0]?.item.headline }
}

/** The page's metadata: titled by the question, its own share image, and never indexed. */
export function qMeta(path: string, question: WeekQuestion | null, heading: string, description: string, image: string) {
  const title = (question?.text || heading) + ' | ' + publication
  return { ...pageMeta(path, title, description, image, question?.text || heading), robots: { index: false, follow: true } }
}

/** The weekly LinkedIn draft Krish posts himself: the question, one line on what the page holds, and the link in the
 *  first comment, where LinkedIn counts it (content-engine config/subscribe-links.json, counted_route, linkedin). Only
 *  for a question Brain Food actually asked: a stand-in from the daily edition is not this week's question. */
export function linkedinDraft(question: WeekQuestion | null, week: string): { post: string; comment: string } | null {
  if (!question || question.source !== 'brain-food' || !realDay(week)) return null
  return {
    post: [question.text, 'That is the question in this week\'s Brain Food. The three stories behind it are on one page, and you can save any of them.', 'Link in the first comment.'].join('\n\n'),
    comment: qUrl(CONFIG.siteUrl, 'li', week),
  }
}

/** What the card hands the browser: the edition with only the three's stories, so the page does not carry the whole
 *  day's feed. The three's tickers stay, for their source lines. */
export function qSnapshot(snapshot: Snapshot, three: readonly Story[]): Snapshot {
  const ids = new Set(three.map((s) => s.item.id))
  return { ...snapshot, items: snapshot.items.filter((i) => ids.has(i.id)), pieces: [], trends: [], attention: [], week_cards: [], piece_questions: {}, piece_voices: {} }
}

/** Raised when the hub cannot be read for a dated card: the page says so rather than claiming the week does not exist. */
export class QUnavailable extends Error {}

export type Q = { week: string; date: string; snapshot: Snapshot; isFixture: boolean; three: Story[]; question: WeekQuestion | null }

/**
 * One card. With no date, this week's: the latest edition (the dated fallback edition when the hub has none, which
 * cannot be saved from) and the Brain Food sent in the last 7 days. With a date, that week's: the newest edition in
 * the 7 days up to it and the Brain Food sent in them; null for a day that is not real, is still to come, or has no
 * edition, and QUnavailable when the hub did not answer.
 */
export const loadQ = cache(async (date?: string): Promise<Q | null> => {
  const today = dayOf(new Date())
  let snapshot: Snapshot, isFixture: boolean
  if (date === undefined) {
    ;({ snapshot, isFixture } = await loadEdition())
  } else {
    if (!realDay(date) || date > today) return null
    const dates = await archiveDates()
    if (!dates) throw new QUnavailable('the archive did not answer')
    const day = editionFor(dates, date)
    if (!day) return null
    const s = await datedEdition(day).catch(() => {
      throw new QUnavailable('the edition did not answer')
    })
    if (!s) return null
    snapshot = s
    isFixture = false
  }
  const week = date ?? today
  // The hub's pieces carry no summary or cover: Substack's own post fills them, and a Substack outage leaves them as they were.
  const posts = await latestPosts(12).catch(() => [])
  const pieces = snapshot.pieces.length ? withPosts(snapshot.pieces, posts) : fixturePieces
  const three = qThree(snapshot, pieces, isFixture)
  const question = weekQuestion(await readBrainFood(week), three)
  return { week, date: snapshot.edition_date, snapshot, isFixture, three, question }
})

export { qPath }
