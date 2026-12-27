import { fallbackUrl, landing } from '@/lib/attribution'
import { CONFIG } from '@/lib/content'
import { signupHeaders, signupPage } from '@/lib/signup-html'

export const dynamic = 'force-dynamic'

export function GET(request: Request) {
  return signupPage(landing(CONFIG.siteUrl + '/subscribe' + new URL(request.url).search))
}

/** A page opened before the site stopped taking addresses can still post its form here. Send that reader to Substack's
 *  own page. The address is never read, kept, passed on or put in the link. */
export async function POST(request: Request) {
  const form = Number(request.headers.get('content-length')) <= 4096 ? await request.formData().catch(() => null) : null
  return new Response(null, { status: 303, headers: { ...signupHeaders, location: fallbackUrl(landing(form?.get('url'))) } })
}
