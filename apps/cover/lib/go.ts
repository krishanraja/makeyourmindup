// The one exit for every new call to action: makeyourmindup.ai/go/<target>?from=<door>&src=<surface>.
// It counts go:<target> by from and src (lib/tally.ts) and sends the reader on with utm tags. A target that is not
// open answers 404, so a link cannot run ahead of the thing it points at.
import { CONFIG, subscribeUrl } from '@/lib/content'
import { fromOf, srcOf, type From, type TallyEvent } from '@/lib/tally'

type Target = { open: boolean; to: () => string; event: TallyEvent; carryRef?: boolean }

export const TARGETS: Record<string, Target> = {
  // Substack's own plans page, where a free reader upgrades.
  upgrade: { open: true, to: () => subscribeUrl(), event: 'go:upgrade' },
  // The cover with the Brain Food sheet open (CardsEdition opens it on ?subscribe), so the sign-up is counted by
  // /api/subscribe with the same from and src.
  subscribe: { open: true, to: () => `${CONFIG.siteUrl}/?subscribe`, event: 'go:subscribe', carryRef: true },
  // CTRL's front door. Closed until Build 7 switches it on in the same sitting as CTRL's own flag.
  'ctrl-start': { open: false, to: () => 'https://ctrl.mindmake.co/start', event: 'go:ctrl-start', carryRef: true },
}

export type Go = { location: string; event: TallyEvent; from: From; src: string }

/** Where a /go link sends the reader, or null for a target that does not exist or is not open. Pure. */
export function goTarget(target: string, query: URLSearchParams): Go | null {
  const t = Object.prototype.hasOwnProperty.call(TARGETS, target) ? TARGETS[target] : undefined
  if (!t || !t.open) return null
  const from = fromOf(query.get('from'))
  const src = srcOf(query.get('src'))
  const url = new URL(t.to())
  if (t.carryRef) {
    url.searchParams.set('from', from)
    url.searchParams.set('src', src)
  }
  // Preserve the scheduler's post tag in the form's first_url and Substack fallback.
  // Keep the original from/src pair for the anonymous click and accepted sign-up counts.
  const content = query.getAll('utm_content')
  if (target === 'subscribe' && content.length === 1 && /^[a-z0-9][a-z0-9_-]{0,63}$/.test(content[0])) {
    url.searchParams.set('utm_content', content[0])
  }
  url.searchParams.set('utm_source', from)
  url.searchParams.set('utm_medium', src)
  url.searchParams.set('utm_campaign', 'go-' + target)
  return { location: url.href, event: t.event, from, src }
}
