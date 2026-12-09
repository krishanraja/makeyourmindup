// The one exit for every new call to action: makeyourmindup.ai/go/<target>?from=<door>&src=<surface>.
// It counts go:<target> by from and src (lib/tally.ts) and sends the reader on with utm tags. A target that is not
// open answers 404, so a link cannot run ahead of the thing it points at.
import { CONFIG, subscribeUrl } from '@/lib/content'
import { handoffOn, readHandoff } from '@/lib/handoff'
import { fromOf, srcOf, type From, type TallyEvent } from '@/lib/tally'

type Target = {
  /** Whether the target is open. A function, so a switch set in Vercel takes effect with the next deploy, with no code change. */
  open: () => boolean
  to: () => string
  event: TallyEvent
  /** Pass from and src on to the destination, so it can count the arrival by them. */
  carryRef?: boolean
  /** The from the destination is told, whatever door the link itself was shared from. */
  sendFrom?: From
  /** Anything else the destination is given, read from the link and cleaned. */
  carry?: (query: URLSearchParams) => Record<string, string>
}

export const TARGETS: Record<string, Target> = {
  // Substack's own plans page, where a free reader upgrades.
  upgrade: { open: () => true, to: () => subscribeUrl(), event: 'go:upgrade' },
  // The cover with the Brain Food sheet open (CardsEdition opens it on ?subscribe), so the sign-up is counted by
  // /api/subscribe with the same from and src.
  subscribe: { open: () => true, to: () => `${CONFIG.siteUrl}/?subscribe`, event: 'go:subscribe', carryRef: true },
  // The reader's own Brain, with their saves (lib/handoff.ts, Build 7). Closed, a 404, until NEXT_PUBLIC_BRAIN_HANDOFF is
  // 1, which is switched on in the same sitting as the destination's own flag. The destination is always told from=mym:
  // the door the reader leaves is this one, whichever channel shared the link. Only well formed save ids (at most 12)
  // and known desk slugs travel.
  'ctrl-start': {
    open: () => handoffOn(),
    to: () => 'https://ctrl.mindmake.co/start',
    event: 'go:ctrl-start',
    carryRef: true,
    sendFrom: 'mym',
    carry: (query) => {
      const h = readHandoff(query)
      return { ...(h.saves.length ? { saves: h.saves.join(',') } : {}), ...(h.desks.length ? { desks: h.desks.join(',') } : {}) }
    },
  },
}

export type Go = { location: string; event: TallyEvent; from: From; src: string }

/** Where a /go link sends the reader, or null for a target that does not exist or is not open. Pure. */
export function goTarget(target: string, query: URLSearchParams): Go | null {
  const t = Object.prototype.hasOwnProperty.call(TARGETS, target) ? TARGETS[target] : undefined
  if (!t || !t.open()) return null
  const from = fromOf(query.get('from'))
  const src = srcOf(query.get('src'))
  const url = new URL(t.to())
  if (t.carryRef) {
    url.searchParams.set('from', t.sendFrom ?? from)
    url.searchParams.set('src', src)
  }
  for (const [k, v] of Object.entries(t.carry?.(query) ?? {})) url.searchParams.set(k, v)
  url.searchParams.set('utm_source', from)
  url.searchParams.set('utm_medium', src)
  url.searchParams.set('utm_campaign', 'go-' + target)
  return { location: url.href, event: t.event, from, src }
}
