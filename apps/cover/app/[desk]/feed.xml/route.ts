import { deskKeys, desks } from '@/lib/desks'
import { deskRss } from '@/lib/edition-feed'
import { myDesksOn } from '@/lib/my-desks'
import { deskEdition } from '@/lib/desk-edition'

// One desk's own feed (Build 6, Follow this desk): every story on the desk from the last 14 editions. Closed, a 404,
// while NEXT_PUBLIC_MY_DESKS is not 1 (lib/my-desks.ts), so no feed address goes out before the desk pages offer it.
export const revalidate = 900
export const dynamicParams = false
export const generateStaticParams = () => deskKeys.map((key) => ({ desk: desks[key].slug }))

export async function GET(_: Request, { params }: { params: Promise<{ desk: string }> }) {
  const slug = (await params).desk
  if (!myDesksOn() || !deskKeys.some((k) => desks[k].slug === slug)) return new Response('Not found', { status: 404 })
  // The same stories the desk page lists (lib/desk-edition.ts), so the page and its feed never disagree.
  const { key, stories } = await deskEdition(slug)
  return new Response(deskRss(key, stories), { headers: { 'content-type': 'application/rss+xml; charset=utf-8' } })
}
