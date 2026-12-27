// The one exit for every new call to action: makeyourmindup.ai/go/<target>?from=<door>&src=<surface>.
// It counts go:<target> by from and src (lib/tally.ts) and sends the reader on with utm tags. A target that is not
// open answers 404, so a link cannot run ahead of the thing it points at.
import { campaignSource, campaignTag } from '@/lib/attribution'
import { BRAIN_START } from '@/lib/brain-door'
import { CONFIG, subscribeUrl } from '@/lib/content'
import { carried } from '@/lib/saves'
import type { From, TallyEvent } from '@/lib/tally'

type Target = { open: boolean; to: () => string; event: TallyEvent; carryRef?: boolean }

export const TARGETS: Record<string, Target> = {
  // Substack's own plans page, where a free reader upgrades.
  upgrade: { open: true, to: () => subscribeUrl(), event: 'go:upgrade' },
  // The Edition opens its Brain Food sheet on ?subscribe. Instagram gets a native
  // form at the exit itself, with the same landing tags and acceptance checks.
  subscribe: { open: true, to: () => `${CONFIG.siteUrl}/?subscribe`, event: 'go:subscribe', carryRef: true },
  // A Brain of the reader's own, in CTRL. It is open exactly while CTRL says it takes readers (lib/brain-door.ts), and it
  // carries the ids of what they saved and nothing else.
  'ctrl-start': { open: false, to: () => BRAIN_START, event: 'go:ctrl-start', carryRef: true },
}

export type Go = { location: string; event: TallyEvent; from: From; src: string }

/** Where a /go link sends the reader, or null for a target that does not exist or is not open. Pure. `brain` is whether
 *  CTRL takes readers now. */
export function goTarget(target: string, query: URLSearchParams, brain = false): Go | null {
  const t = Object.prototype.hasOwnProperty.call(TARGETS, target) ? TARGETS[target] : undefined
  if (!t || !(target === 'ctrl-start' ? brain : t.open)) return null
  const { from, src } = campaignSource(query)
  const url = new URL(t.to())
  if (t.carryRef) {
    url.searchParams.set('from', from)
    url.searchParams.set('src', src)
  }
  if (target === 'ctrl-start') {
    const saves = carried(query.getAll('saves').flatMap(v => v.split(',')))
    if (saves.length) url.searchParams.set('saves', saves.join(','))
  }
  // Preserve the scheduler's post tag in the form's first_url and Substack fallback.
  // Keep the original from/src pair for the anonymous click and accepted sign-up counts.
  const content = campaignTag(query, 'utm_content')
  if (target === 'subscribe' && content) url.searchParams.set('utm_content', content)
  url.searchParams.set('utm_source', from)
  url.searchParams.set('utm_medium', src)
  url.searchParams.set('utm_campaign', 'go-' + target)
  return { location: url.href, event: t.event, from, src }
}
