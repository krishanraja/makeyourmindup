// My desks (Build 6 of the plan approved on 8 Dec 2026): up to three industries instead of one, a desk page a reader can
// follow (its own feed and a sign-up form), Ask about this week and Listen.
//
// Built dark. Everything a reader would notice is off until NEXT_PUBLIC_MY_DESKS is 1 (Next writes it into the build,
// so a change takes a redeploy). The plan starts it only once Save has passed its seven-day test. While it is off the
// edition keeps one desk, the desk pages draw no Follow block, the desk feeds answer 404, and nothing new is counted.
// The one change that is not behind the switch is where the choice is kept: 'mymu-desks', a list, which reads the old
// 'mymu-desk' once and keeps writing it, so a rollback finds the reader's desk where it always was.
//
// Pure functions, so the rules are tested without a browser. The copy lives in content/site.json myDesks.
import site from '../content/site.json'
import { desks } from './desks'
import { keys, type Desk, type Sector } from './hub'

/** The most desks a reader follows at once. */
export const MAX_DESKS = 3
export const DESKS_KEY = 'mymu-desks'
/** The single desk the edition kept before Build 6. Still written, as the first desk or "all", for a rollback. */
export const OLD_DESK_KEY = 'mymu-desk'

/**
 * Whether My desks is on. NEXT_PUBLIC_ so the edition can read it: Next writes the value into the page when it builds,
 * so the default argument must stay this exact expression. Only the exact string 1 turns it on.
 */
export const myDesksOn = (flag: string | undefined = process.env.NEXT_PUBLIC_MY_DESKS) => flag === '1'

/** How many desks a reader may hold: three while the switch is on, one (the old picker) while it is off. */
export const deskLimit = (on = myDesksOn()) => (on ? MAX_DESKS : 1)

const isSector = (v: unknown): v is Sector => typeof v === 'string' && (keys as readonly string[]).includes(v)

/** A stored list read leniently: known desks only, each once, in the order chosen, at most `max`. "all" or anything
 *  unknown is dropped, so an empty list means all industries. Accepts the JSON the page stored or an array. */
export function parseDesks(raw: unknown, max = MAX_DESKS): Sector[] {
  let list: unknown = raw
  if (typeof raw === 'string') {
    try {
      list = JSON.parse(raw)
    } catch {
      list = [raw]
    }
  }
  if (!Array.isArray(list)) list = [list]
  const out: Sector[] = []
  for (const v of list as unknown[]) {
    if (isSector(v) && !out.includes(v)) out.push(v)
    if (out.length === max) break
  }
  return out
}

type Store = Pick<Storage, 'getItem' | 'setItem'>

/**
 * The reader's desks: the list if one is kept, else the old single desk (migrated on the next save), else none.
 * saveDesks writes the old key as the list's first desk, or "all", so the two keys only disagree when an older build
 * wrote the old key alone, after a rollback. That choice is the newest one, so it wins: a known desk missing from the
 * list goes first, and "all" clears the list.
 */
export function loadDesks(store: Pick<Storage, 'getItem'>, max = MAX_DESKS): Sector[] {
  const list = store.getItem(DESKS_KEY),
    old = store.getItem(OLD_DESK_KEY)
  if (list === null) return parseDesks(old, max)
  const kept = parseDesks(list, MAX_DESKS)
  if (old === 'all' && kept.length) return []
  if (isSector(old) && kept[0] !== old) return [old, ...kept.filter((k) => k !== old)].slice(0, max)
  return kept.slice(0, max)
}

/** Keep the list, and the first desk under the old key so an older build still opens on it. */
export function saveDesks(store: Store, list: readonly Sector[]) {
  store.setItem(DESKS_KEY, JSON.stringify(list))
  store.setItem(OLD_DESK_KEY, list[0] ?? 'all')
}

/**
 * One press on a desk. "all" clears the list. With a limit of one it is the old picker: the desk pressed becomes the
 * desk. Otherwise a press adds the desk, or removes it if it is already there; a fourth desk takes the place of the
 * oldest, so the reader's newest choices are the ones kept.
 */
export function toggleDesk(list: readonly Sector[], d: Desk, max = MAX_DESKS): Sector[] {
  if (d === 'all') return []
  if (max <= 1) return [d]
  if (list.includes(d)) return list.filter((k) => k !== d)
  return [...list, d].slice(-max)
}

/** The desks as the edition cuts them: the list, or "all" when it is empty. */
export const chosen = (list: readonly Sector[]): Desk[] => (list.length ? [...list] : ['all'])

/** Labels joined as a reader says them: "Music", "Music and Gaming", "Music, Gaming and Sport". */
export function joinLabels(labels: readonly string[]): string {
  if (labels.length < 2) return labels[0] ?? ''
  return labels.slice(0, -1).join(', ') + ' and ' + labels[labels.length - 1]
}

/** The src a desk_set count carries: how many desks the reader holds now (0 is all industries). A number, never a
 *  desk name, so the count says how many readers pick two or more without saying who picked what. */
export const deskSetSrc = (n: number) => 'desks-' + Math.max(0, Math.min(MAX_DESKS, Math.floor(n)))

/** The src a sign-up from a desk page carries, as Build 1's rates read it: desk-music, desk-film-tv. */
export const deskSignupSrc = (d: Sector) => 'desk-' + desks[d].slug

/** Whether an Ask press is a question the reader asked. A suggestion pressed, or the suggestion the box opens with sent
 *  unchanged, is not: those come from the week's own stories and always find an answer, so counting them would pass
 *  the seven-day test with no reader typing anything. Compared without case or outer spaces. */
export function typedQuestion(v: string, prompts: readonly string[]): boolean {
  const q = v.trim().toLowerCase()
  return q.length > 0 && !prompts.some((p) => p.trim().toLowerCase() === q)
}

/** The desk count a page sends when it is hidden: the number of desks the reader left with, if they changed it and it
 *  differs from the last one this page sent, else nothing. One count per visit that changed the desks, by where the
 *  reader settled, so three presses on the way to three desks are one count, not three. */
export const deskSetToSend = (pending: number | null, sent: number | null): number | null =>
  pending === null || pending === sent ? null : pending

/** The src an Ask count carries: answered, or found nothing. The question itself is never sent. */
export const askSrc = (answered: boolean) => (answered ? 'ask' : 'ask-none')

/** A desk's own feed, relative to the site. */
export const deskFeedPath = (d: Sector) => '/' + desks[d].slug + '/feed.xml'

export const MY_DESKS = site.myDesks

/** The privacy sentence for what My desks counts, or null while it is off. */
export const myDesksPrivacy = (on = myDesksOn()) => (on ? site.myDesks.privacy : null)
