import { CLIENT_EVENTS, fromOf, isCrawler, recordCount, srcOf, tallySecret, tokenFresh, type TallyEvent } from '@/lib/tally'
import { myDesksOn } from '@/lib/my-desks'

// The page beacon's one door to the counter (lib/tally.ts). It takes { event, from, src, token } and nothing else:
// an event the pages may post, the token the server render embedded for today or yesterday, and the shared from and
// src. A malformed body or an event it does not know is refused with 400. A crawler, a stale token or a counter that
// is not set up is dropped quietly with 204, the same answer as a count, so nobody can probe which is which.
export const dynamic = 'force-dynamic'

const quiet = () => new Response(null, { status: 204, headers: { 'cache-control': 'no-store' } })

export async function POST(request: Request) {
  let body: { event?: unknown; from?: unknown; src?: unknown; token?: unknown }
  try {
    const text = await request.text()
    if (text.length > 1000) return Response.json({ ok: false, reason: 'size' }, { status: 400 })
    body = JSON.parse(text)
    if (!body || typeof body !== 'object') throw Error('not an object')
  } catch {
    return Response.json({ ok: false, reason: 'body' }, { status: 400 })
  }
  if (!(CLIENT_EVENTS as readonly unknown[]).includes(body.event)) return Response.json({ ok: false, reason: 'event' }, { status: 400 })
  const secret = tallySecret()
  // My desks' counts (lib/my-desks.ts) are dropped while it is off, the same quiet answer as a count.
  const dark = (body.event === 'desk_set' || body.event === 'ask_answered') && !myDesksOn()
  if (dark || !secret || isCrawler(request.headers.get('user-agent')) || !tokenFresh(body.token, secret, new Date())) return quiet()
  await recordCount({ event: body.event as TallyEvent, from: fromOf(body.from), src: srcOf(body.src) })
  return quiet()
}
