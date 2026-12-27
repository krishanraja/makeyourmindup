import { after } from 'next/server'
import { brainOpen } from '@/lib/brain-door'
import { goTarget } from '@/lib/go'
import { signupPage } from '@/lib/signup-html'
import { isCrawler, recordCount } from '@/lib/tally'

export const dynamic = 'force-dynamic'

function isClick(request: Request) {
  if (request.method !== 'GET' || isCrawler(request.headers.get('user-agent'))) return false
  return !['purpose', 'sec-purpose'].some(key => /prefetch|prerender/i.test(request.headers.get(key) || ''))
}

export async function GET(request: Request, { params }: { params: Promise<{ target: string }> }) {
  const { target } = await params
  const go = goTarget(target, new URL(request.url).searchParams, target === 'ctrl-start' && await brainOpen())
  if (!go) return new Response('Not found', { status: 404, headers: { 'cache-control': 'no-store' } })
  if (isClick(request)) {
    // Start once, keep the runtime alive for the bounded write and never put
    // the counter between a reader and the page. No retry after a failed count.
    const count = recordCount({ event: go.event, from: go.from, src: go.src })
    try { after(count) } catch { /* Without a Next request scope the promise is already running. */ }
  }
  // Instagram has already navigated through its own script-only link wrapper.
  // Use the validated channel, not a particular version of the app's user agent.
  if (target === 'subscribe' && go.from === 'ig') return signupPage(new URL(go.location))
  return new Response(null, { status: 302, headers: { location: go.location, 'cache-control': 'no-store' } })
}
