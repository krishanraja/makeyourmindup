import { goTarget } from '@/lib/go'
import { isCrawler, recordCount } from '@/lib/tally'

// makeyourmindup.ai/go/<target>?from=<door>&src=<surface> (lib/go.ts). Counts go:<target>, unless a crawler asked,
// then redirects. Never cached, so every press is its own count.
export const dynamic = 'force-dynamic'

export async function GET(request: Request, { params }: { params: Promise<{ target: string }> }) {
  const { target } = await params
  const go = goTarget(target, new URL(request.url).searchParams)
  if (!go) return new Response('Not found', { status: 404, headers: { 'cache-control': 'no-store' } })
  if (!isCrawler(request.headers.get('user-agent'))) await recordCount({ event: go.event, from: go.from, src: go.src })
  return new Response(null, { status: 302, headers: { location: go.location, 'cache-control': 'no-store' } })
}
