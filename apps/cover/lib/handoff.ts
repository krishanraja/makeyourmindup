// The hand-off from the Saved sheet to the reader's own Brain (Build 7 of the plan approved on 8 Dec 2026).
//
// Built dark. Everything here is off until NEXT_PUBLIC_BRAIN_HANDOFF is 1 (Next writes it into the build, so a change
// takes a redeploy). It is switched on only in the same sitting as the destination's own flag, after Krish amends
// brand-kit/README.md rule 4 (product chrome may name the product; editorial stays clean). While it is off the Saved
// sheet draws nothing new and /go/ctrl-start answers 404.
//
// The one link: makeyourmindup.ai/go/ctrl-start?from=mym&src=saved&saves=<ids>&desks=<slugs>. The /go route counts
// go:ctrl-start by from and src (lib/tally.ts) and sends the reader on with the saves (lib/go.ts). What travels is the
// list of save ids in the shared grammar (lib/saves.ts) and the reader's chosen desk, nothing else: no title, address,
// email or note. The destination admits each id against its own reads, so an id is a pointer, never content.
//
// Pure functions, so the rules are tested without a browser. The copy lives in content/site.json brainHandoff, in two
// variants; `variant` there picks one (the buyer ruling of 8 Dec 2026 picks `buyer`).
import site from '../content/site.json'
import { desks } from './desks'
import { keys, type Sector } from './hub'
import { myDesksOn } from './my-desks'
import { parseSaveId, type SaveEntry } from './saves'

/** The most save ids one hand-off carries. The newest go first; the rest stay on the device. */
export const HANDOFF_MAX = 12

/**
 * Whether the hand-off is on. NEXT_PUBLIC_ so the Saved sheet can read it: Next writes the value into the page when it
 * builds, so the default argument must stay this exact expression. Only the exact string 1 turns it on.
 */
export const handoffOn = (flag: string | undefined = process.env.NEXT_PUBLIC_BRAIN_HANDOFF) => flag === '1'

/** Save ids as they may travel: well formed, each once, in the order given, at most HANDOFF_MAX. */
export function handoffIds(raw: readonly unknown[]): string[] {
  const out: string[] = []
  for (const r of raw) {
    const id = parseSaveId(r)
    if (!id) continue
    const canon = id.kind === 'piece' ? 'piece:' + id.piece : `story:${id.date}/${id.item}`
    if (!out.includes(canon)) out.push(canon)
    if (out.length === HANDOFF_MAX) break
  }
  return out
}

const SLUGS = keys.map((k) => desks[k].slug)

/** Desk slugs as they may travel: known desks only, each once. A desk key (film_tv) is read as its slug (film-tv). */
export function handoffDesks(raw: readonly unknown[]): string[] {
  const out: string[] = []
  for (const r of raw) {
    const s = typeof r === 'string' ? (keys.includes(r as Sector) ? desks[r as Sector].slug : r) : null
    if (s && SLUGS.includes(s) && !out.includes(s)) out.push(s)
  }
  return out
}

/** The ids and desks a /go/ctrl-start link carries, read leniently: anything not in the grammar is dropped. */
export function readHandoff(query: URLSearchParams) {
  const split = (k: string) => query.getAll(k).flatMap((v) => v.split(','))
  return { saves: handoffIds(split('saves')), desks: handoffDesks(split('desks')) }
}

/** The /go link the Saved sheet's primary action opens. Relative, so it stays on whichever host served the page. */
export function handoffHref(list: readonly Pick<SaveEntry, 'id'>[], deskList: readonly unknown[] = []) {
  const q = new URLSearchParams({ from: 'mym', src: 'saved', saves: handoffIds(list.map((e) => e.id)).join(','), desks: handoffDesks(deskList).join(',') })
  return '/go/ctrl-start?' + q.toString()
}

export type HandoffCopy = (typeof site.brainHandoff.variants)[keyof typeof site.brainHandoff.variants]
export type HandoffVariant = keyof typeof site.brainHandoff.variants

/** The copy in force: the variant site.json names, or the first one when it names none that exists. */
export function handoffCopy(variant: string = site.brainHandoff.variant): HandoffCopy {
  const v = site.brainHandoff.variants as Record<string, HandoffCopy>
  return v[variant] ?? Object.values(v)[0]
}

/** "{n}" and "{all}" filled in. */
const fill = (s: string, n: number, all: number) => s.replace(/\{n\}/g, String(n)).replace(/\{all\}/g, String(all))

export type HandoffView = { href: string; action: string; count: string; line: string; note: string }

/**
 * What the Saved sheet draws for the hand-off, or null when it draws nothing: the switch is off, or nothing is saved.
 * The sheet renders only from this, so with the switch off no word of the hand-off can reach the page.
 */
export function handoffView(list: readonly Pick<SaveEntry, 'id'>[], opts: { on?: boolean; desks?: readonly unknown[]; copy?: HandoffCopy } = {}): HandoffView | null {
  if (!(opts.on ?? handoffOn())) return null
  const n = handoffIds(list.map((e) => e.id)).length
  if (!n) return null
  const c = opts.copy ?? handoffCopy()
  const count = n === list.length ? (n === 1 ? c.countOne : fill(c.countAll, n, n)) : fill(c.countSome, n, list.length)
  return { href: handoffHref(list, opts.desks ?? []), action: c.action, count, line: c.line, note: c.note }
}

/** The privacy page's extra sentence about the hand-off, only while it is on. While My desks is on too the link can carry
 *  up to three desks, so the sentence says desks; the singular one is true only while My desks is off, when the Saved
 *  sheet sends one desk at most (Saved.tsx reads the desks with lib/my-desks.ts deskLimit). */
export const handoffPrivacy = (on = handoffOn(), severalDesks = myDesksOn()) =>
  on ? (severalDesks ? site.brainHandoff.privacyDesks : site.brainHandoff.privacy) : null
