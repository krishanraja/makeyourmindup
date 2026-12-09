import { QPage } from '@/components/q/QPage'
import { Tally } from '@/components/Tally'
import { SITE } from '@/lib/content'
import { loadQ, qMeta } from '@/lib/q'

// The week's question card: the one link every bio, the video close and the weekly LinkedIn post share
// (/q?from=<channel>, lib/utm.ts). Never indexed, never in the sitemap. An arrival is counted as q_open by from.
export const revalidate = 900

export async function generateMetadata() {
  const q = await loadQ()
  return qMeta('/q', q?.question ?? null, SITE.q.heading, SITE.q.description, '/q/opengraph-image?v=' + encodeURIComponent((q?.week ?? '') + '-' + (q?.question?.source ?? 'none')))
}

export default async function Page() {
  // With no date the card always has an edition: the latest, or the labelled fallback one, as the front page does.
  const q = (await loadQ())!
  return (
    <>
      <Tally event="q_open" src="q" />
      <QPage q={q} />
    </>
  )
}
