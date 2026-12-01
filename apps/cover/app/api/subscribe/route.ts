import { CONFIG, subscribeUrl } from '@/lib/content'

// One-step subscribe: the reader's email goes straight to the publication's Substack free sign-up, so nobody has to
// type it twice on a second page. Substack has no official sign-up API; this is the same request its own form makes.
// If Substack refuses or changes it, the reply says so and the page falls back to Substack's own subscribe page with
// the email prefilled, which is how the site worked before. Nothing is stored here.
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,24}$/

export async function POST(request: Request) {
  let email = ''
  try {
    const body = (await request.json()) as { email?: unknown }
    email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  } catch {}
  if (!EMAIL.test(email)) return Response.json({ ok: false, reason: 'email' }, { status: 400 })
  const fallback = subscribeUrl(email)
  try {
    const res = await fetch(`${CONFIG.substackUrl}/api/v1/free?nojs=true`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({
        email,
        first_url: CONFIG.siteUrl + '/',
        first_referrer: '',
        current_url: CONFIG.siteUrl + '/',
        current_referrer: '',
        source: 'cover_site',
      }),
      signal: AbortSignal.timeout(8000),
    })
    if (!res.ok) return Response.json({ ok: false, reason: 'upstream', fallback }, { status: 502 })
    return Response.json({ ok: true })
  } catch {
    return Response.json({ ok: false, reason: 'unavailable', fallback }, { status: 502 })
  }
}
