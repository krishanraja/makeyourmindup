import { timingSafeEqual } from 'node:crypto'
import { recordCount } from '@/lib/tally'

// The counter's daily beat (lib/tally.ts). A Vercel cron (vercel.json) calls this once a day and it adds one to the
// day's beat count, so the reader (scripts/tally-read.mjs) can tell a quiet day, with a beat and no reader, from a
// day the counter did not write at all, which is missing. Vercel sends CRON_SECRET as a bearer token; anything else is
// refused. With no CRON_SECRET set it answers 503 and counts nothing.
export const dynamic = 'force-dynamic'

const answer = (status: number, body: Record<string, unknown>) =>
  Response.json(body, { status, headers: { 'cache-control': 'no-store' } })

function sameSecret(given: string, want: string) {
  const a = Buffer.from(given)
  const b = Buffer.from(want)
  return a.length === b.length && timingSafeEqual(a, b)
}

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET?.trim()
  if (!secret || secret.length < 16) return answer(503, { ok: false, reason: 'not set up' })
  if (!sameSecret(request.headers.get('authorization') || '', `Bearer ${secret}`)) return answer(401, { ok: false })
  const ok = await recordCount({ event: 'beat', from: 'mym', src: 'cron' })
  return answer(ok ? 200 : 503, { ok })
}
