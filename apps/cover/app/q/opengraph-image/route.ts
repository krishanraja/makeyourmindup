import { SITE } from '@/lib/content'
import { loadQ, qCardText } from '@/lib/q'
import { shareCard } from '@/lib/share-card'

// The week's question card's share image (lib/share-card.tsx): the question, else the lead story.
export const dynamic = 'force-static'
export const revalidate = 900

export async function GET() {
  const q = await loadQ()
  return shareCard(q && qCardText(q.question, q.three, SITE.q.kicker))
}
