import { CONFIG, subscribeUrl } from '@/lib/content'
import { sendingNow } from '@/lib/sending'
import { fromOf, recordCount, srcOf } from '@/lib/tally'

// One-step subscribe: the reader's email goes straight to the publication's Substack free sign-up, so nobody has to
// type it twice on a second page. Substack has no official sign-up API; this is the same request its own form makes.
// If Substack refuses or changes it, the reply says so and the page falls back to Substack's own subscribe page with
// the email prefilled, which is how the site worked before. Nothing about the reader is stored here; a sign-up
// Substack accepted adds one to a count by from and src.
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,24}$/

const SITE = new URL(CONFIG.siteUrl)

/** The page the reader subscribed from, kept only when it is this site, so a post's utm_ tags reach Substack. */
function landing(raw: unknown) {
  try {
    const url = new URL(String(raw))
    if (url.hostname.replace(/^www\./, '') !== SITE.hostname.replace(/^www\./, '')) throw Error('off site')
    return url
  } catch {
    return new URL('/', SITE)
  }
}

/** Substack's own page with the email prefilled and the landing page's utm_ tags carried over, for the fallback. */
function fallbackUrl(email: string, from: URL) {
  const url = new URL(subscribeUrl(email))
  from.searchParams.forEach((value, key) => {
    if (key.startsWith('utm_')) url.searchParams.set(key, value.slice(0, 120))
  })
  return url.href
}

export async function POST(request: Request) {
  let email = '',
    from = new URL('/', SITE),
    referrer = ''
  try {
    const body = (await request.json()) as { email?: unknown; url?: unknown; referrer?: unknown }
    email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
    from = landing(body.url)
    referrer = typeof body.referrer === 'string' ? body.referrer.slice(0, 500) : ''
  } catch {}
  if (!EMAIL.test(email)) return Response.json({ ok: false, reason: 'email' }, { status: 400 })
  const fallback = fallbackUrl(email, from)
  try {
    const res = await fetch(`${CONFIG.substackUrl}/api/v1/free?nojs=true`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({
        email,
        first_url: from.href,
        first_referrer: referrer,
        current_url: from.href,
        current_referrer: referrer,
        source: 'cover_site',
      }),
      signal: AbortSignal.timeout(8000),
      redirect: 'manual',
    })
    // Substack's own answer, read as it gives it (checked 1 Dec 2026): a sign-up it accepts comes back as a redirect to
    // the publication with showWelcome=true; a refusal is a 400 with its reasons. Anything else is not counted as a
    // sign-up, and the reader goes to Substack's own page instead, so nobody is told they are in when they are not.
    const location = res.headers.get('location') || ''
    if (res.status >= 300 && res.status < 400 && /[?&]showWelcome=true\b/.test(location)) {
      // Only a sign-up Substack accepted is counted, by the from and src the reader landed with (lib/tally.ts).
      // Counts only: the email is never passed on.
      // The reply also says whether Brain Food is sending, so the page promises Saturday only while that is true.
      const [sending] = await Promise.all([
        sendingNow(),
        recordCount({ event: 'signup', from: fromOf(from.searchParams.get('from')), src: srcOf(from.searchParams.get('src')) }),
      ])
      return Response.json({ ok: true, sending })
    }
    if (res.status === 400) return Response.json({ ok: false, reason: 'email', fallback }, { status: 400 })
    return Response.json({ ok: false, reason: 'upstream', fallback }, { status: 502 })
  } catch {
    return Response.json({ ok: false, reason: 'unavailable', fallback }, { status: 502 })
  }
}
