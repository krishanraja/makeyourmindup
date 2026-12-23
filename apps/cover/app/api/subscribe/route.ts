import { CONFIG } from '@/lib/content'
import { fallbackUrl, landing } from '@/lib/attribution'
import { sendingUntil } from '@/lib/sending'
import { fromOf, recordCount, srcOf } from '@/lib/tally'

// This is Substack's free form, not a supported API. Only its known welcome
// redirect is an acceptance. Do not follow it or retry a possibly successful POST.
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,24}$/
const reply = (data: object, status = 200) =>
  Response.json(data, { status, headers: { 'cache-control': 'private, no-store' } })

const providerForm = CONFIG.substackUrl + '/api/v1/free?nojs=true'

function accepted(res: Response) {
  const location = res.headers.get('location')
  if (!location || ![302, 303].includes(res.status)) return false
  try {
    const url = new URL(location, providerForm)
    const welcome = url.searchParams.getAll('showWelcome')
    return url.origin === CONFIG.substackUrl && url.pathname === '/' && !url.username && !url.password &&
      welcome.length === 1 && welcome[0] === 'true'
  } catch {
    return false
  }
}

export async function POST(request: Request) {
  if (request.headers.get('sec-fetch-site') === 'cross-site' ||
      request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    return reply({ ok: false, reason: 'request' }, 400)
  }
  const body = await request.json().catch(() => null)
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : ''
  if (email.length > 254 || !EMAIL.test(email)) return reply({ ok: false, reason: 'email' }, 400)
  const from = landing(body.url)
  const fallback = fallbackUrl(from)
  try {
    const res = await fetch(providerForm, {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({
        email, first_url: from.href, current_url: from.href,
        first_referrer: '', current_referrer: '', source: 'cover_site',
      }),
      signal: AbortSignal.timeout(8000),
      redirect: 'manual',
    })
    if (accepted(res)) {
      // The counter receives neither email nor URL. A counter failure cannot undo acceptance.
      const [until] = await Promise.all([
        sendingUntil(),
        recordCount({ event: 'signup', from: fromOf(from.searchParams.get('from')), src: srcOf(from.searchParams.get('src')) }),
      ])
      const response = reply({ ok: true, sending: until > 0 })
      if (until) response.headers.set('x-brain-food-until', String(until))
      return response
    }
    if (res.status === 400) return reply({ ok: false, reason: 'email', fallback }, 400)
    return reply({ ok: false, reason: 'upstream', fallback }, 502)
  } catch {
    return reply({ ok: false, reason: 'unavailable', fallback }, 502)
  }
}
