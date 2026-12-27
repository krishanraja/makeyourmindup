import { kept, MOST_AT_ONCE } from '@/lib/kept'
import { saveRef } from '@/lib/saves'

// GET /api/kept?ids=<id>,<id>: what each save id stands for today (lib/kept.ts). Public facts, the same for everybody; it
// stores nothing and counts nothing. An answer with a source down is not kept long, and says which source it was.
export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  const ids = (new URL(request.url).searchParams.get('ids') ?? '').split(',').filter(Boolean)
  const answer = (body: object, status: number, cache: string) => Response.json(body, { status, headers: { 'cache-control': cache } })
  if (!ids.length || ids.length > MOST_AT_ONCE || !ids.every(saveRef)) return answer({ ok: false, reason: 'ids' }, 400, 'no-store')
  const got = await kept(ids)
  return answer({ ok: true, version: 1, ...got }, 200, got.down.length ? 'no-store' : 'public, s-maxage=900, stale-while-revalidate=3600')
}
