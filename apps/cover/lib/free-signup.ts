import { CONFIG } from '@/lib/content'
import { fallbackUrl, landing } from '@/lib/attribution'
import { sendingUntil } from '@/lib/sending'
import { fromOf, recordCount, srcOf } from '@/lib/tally'

// This is Substack's free form, not a supported API. Only its known welcome
// redirect is an acceptance. Do not follow it or retry a possibly successful POST.
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,24}$/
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

export type SignupResult =
  | { ok: true; until: number }
  | { ok: false; reason: 'email' | 'upstream' | 'unavailable'; fallback?: string }

/** One provider call for both the enhanced Edition and a plain browser form.
 * Only an explicit welcome counts. A missing response is never retried. */
export async function requestSubscription(address: unknown, page: unknown, form: 'native' | 'edition'): Promise<SignupResult> {
  const email = typeof address === 'string' ? address.trim().toLowerCase() : ''
  if (email.length > 254 || !EMAIL.test(email)) return { ok: false, reason: 'email' }
  const from = landing(page)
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
        // Only the Edition shows a date. The inbox page needs no archive read.
        form === 'edition' ? sendingUntil() : 0,
        recordCount({ event: 'signup', from: fromOf(from.searchParams.get('from')), src: srcOf(from.searchParams.get('src')) }),
      ])
      return { ok: true, until }
    }
    return { ok: false, reason: res.status === 400 ? 'email' : 'upstream', fallback }
  } catch {
    return { ok: false, reason: 'unavailable', fallback }
  }
}
