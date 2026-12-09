import { SITE } from '@/lib/content'
import { loadQ, qCardText } from '@/lib/q'
import { shareCard } from '@/lib/share-card'

// One week's share image: that week's question over its date, else the week's lead story.
export const dynamic = 'force-static'
export const revalidate = 3600
export async function generateStaticParams() {
  return []
}

export async function GET(_: Request, { params }: { params: Promise<{ date: string }> }) {
  const { date } = await params
  const q = await loadQ(date).catch(() => null)
  if (!q) return new Response(null, { status: 404 })
  return shareCard(qCardText(q.question, q.three, SITE.q.kicker))
}
