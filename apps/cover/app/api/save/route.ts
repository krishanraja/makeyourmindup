import { parseSaveId, resolveSave } from '@/lib/saves'
import { latestEdition, recentEditions } from '@/lib/published'
import { latestPosts } from '@/lib/rss'

// A Brain Food Save link's one read (makeyourmindup.ai/?save=<id>&from=bf, components/edition/Saved.tsx): what the id
// names, found in what the site already reads. A story is looked for in the last 14 daily editions (recentEditions), a
// piece in the newest pieces joined to content-engine's catalogue. It answers only the story's public headline, source,
// date and addresses; it stores nothing and counts nothing (the page counts the save, by from and src, lib/tally.ts).
// An id outside the grammar is 400; one the editions no longer hold is 404, never a guess.
export const dynamic = 'force-dynamic'

const json = (body: unknown, status: number, cache: string) =>
  Response.json(body, { status, headers: { 'cache-control': cache } })

export async function GET(request: Request) {
  const raw = new URL(request.url).searchParams.get('id')
  const id = parseSaveId(raw)
  if (!id) return json({ ok: false, reason: 'id' }, 400, 'no-store')
  const [editions, pieces] = await Promise.all([
    id.kind === 'story' ? recentEditions().catch(() => []) : Promise.resolve([]),
    id.kind === 'piece'
      ? Promise.all([latestPosts(12).catch(() => []), latestEdition().catch(() => null)]).then(([posts, e]) => [...posts, ...(e?.pieces ?? [])])
      : Promise.resolve([]),
  ])
  const entry = resolveSave(raw, editions, pieces)
  if (!entry) return json({ ok: false, reason: 'not_found' }, 404, 'public, s-maxage=300')
  return json({ ok: true, entry }, 200, 'public, s-maxage=900, stale-while-revalidate=3600')
}
