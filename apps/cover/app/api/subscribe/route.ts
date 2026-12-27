import { fallbackUrl, landing } from '@/lib/attribution'

/** A page opened before the site stopped taking addresses can still post here. It is told the request was not made and
 *  given Substack's own page. The address is never read, kept or passed on, and nothing is counted as a sign-up. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  return Response.json({ ok: false, reason: 'unavailable', fallback: fallbackUrl(landing(body?.url)) },
    { status: 503, headers: { 'cache-control': 'private, no-store' } })
}
