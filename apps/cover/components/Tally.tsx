import { dayOf, tallySecret, tallyToken } from '@/lib/tally'
import { TallyBeacon } from './TallyBeacon'

/**
 * The visit counter's server half (lib/tally.ts). It embeds today's token in the render and draws nothing. It goes
 * only on pages that revalidate (every 900 to 3600 seconds), because the counter accepts a token for today and
 * yesterday and drops anything older; a page built once and never rendered again would carry a dead token.
 * With no TALLY_SECRET set it renders nothing at all, so the counter is off by default.
 */
export function Tally({ event, src }: { event?: 'visit' | 'q_open'; src?: string } = {}) {
  const secret = tallySecret()
  return secret ? <TallyBeacon token={tallyToken(secret, dayOf(new Date()))} event={event} src={src} /> : null
}
