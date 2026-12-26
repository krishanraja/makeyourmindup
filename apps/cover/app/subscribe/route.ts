import { landing } from '@/lib/attribution'
import { CONFIG } from '@/lib/content'
import { requestSubscription } from '@/lib/free-signup'
import { signupHeaders, signupPage } from '@/lib/signup-html'

export const dynamic = 'force-dynamic'

export function GET(request: Request) {
  const { search, searchParams } = new URL(request.url)
  const page = landing(CONFIG.siteUrl + '/subscribe' + search)
  // A neutral, refreshable instruction. Knowing the URL never proves acceptance.
  return signupPage(page, searchParams.get('check-inbox') === '' ? 'inbox' : 'open')
}

function sameOrigin(request: Request) {
  const site = request.headers.get('sec-fetch-site')
  const origin = request.headers.get('origin')
  if (site && site !== 'same-origin') return false
  if (!origin) return site === 'same-origin'
  // Next may represent the loopback IP as localhost in request.url. Use
  // the browser's exact origin, including the original host and port.
  const url = new URL(request.url)
  const host = request.headers.get('host') || url.host
  return origin === CONFIG.siteUrl || origin === url.protocol + '//' + host
}

export async function POST(request: Request) {
  const restart = () => signupPage(new URL('/subscribe', CONFIG.siteUrl), 'restart')
  if (!sameOrigin(request) ||
      request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/x-www-form-urlencoded' ||
      Number(request.headers.get('content-length')) > 4096) return restart()
  const data = await request.formData().catch(() => null)
  if (!data || data.getAll('email').length !== 1 || data.getAll('url').length !== 1) return restart()
  const email = data.get('email')
  if (typeof email !== 'string' || email.length > 254) return restart()
  const page = landing(data.get('url'))
  const result = await requestSubscription(email, page.href, 'native', 'site-form')
  if (!result.ok) return signupPage(page, result.reason === 'email' ? 'email' : 'uncertain', email)
  // Reload must not replay an accepted POST. Never carry an address in the URL.
  return new Response(null, { status: 303, headers: { ...signupHeaders, location: '/subscribe?check-inbox' } })
}
