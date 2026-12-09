import Edition from '@/components/edition/Edition'
import { Splash } from '@/components/Splash'
import { Tally } from '@/components/Tally'
import { loadEdition, fixturePieces } from '@/lib/hub'
import { latestPosts, postKey } from '@/lib/rss'

import { pageMeta, publication } from '@/lib/discovery'
import { SITE } from '@/lib/content'
import { archiveDates, latestLead, recentEditions } from '@/lib/published'
import { ownPick, weekItems } from '@/lib/edition'
import { myDesksOn } from '@/lib/my-desks'

export const revalidate = 900

export async function generateMetadata() {
  const lead = await latestLead()
  const version = '?v=' + (lead ? encodeURIComponent(lead.date + '-' + lead.story.item.id) : 'brand')
  return pageMeta('/', SITE.meta.title, SITE.meta.description, '/opengraph-image' + version,
    lead?.story.item.headline || publication + '. Creativity, AI and money, simplified.', '/twitter-image' + version)
}

// The homepage always shows an edition: the latest published one, or the dated fallback edition when the hub has none
// (it is labelled with its own date). The fallback never links to a dated page, because it has none.
export default async function Page() {
  const [edition, posts, dates] = await Promise.all([loadEdition(), latestPosts(12).catch(() => []), archiveDates()])
  // Ask about this week (Build 6) answers from the last seven editions; nothing is read or sent while My desks is off.
  // The fallback edition is weeks old and its prompts are canned, so when the hub is down there is no week to ask.
  const week = myDesksOn() && !edition.isFixture
    ? weekItems([edition.snapshot, ...(await recentEditions().catch(() => []))], edition.snapshot.edition_date)
    : []
  const catalogue = new Map(edition.snapshot.pieces.map((p) => [postKey(p.link), p]))
  const pieces = posts.length
    ? posts.map((p) => {
        const match = catalogue.get(postKey(p.link))
        return {
          ...p,
          series: p.series || match?.series,
          piece_id: p.piece_id || (edition.isFixture ? undefined : match?.piece_id),
          image: edition.isFixture && match?.image ? match.image : p.image || match?.image,
        }
      })
    : edition.snapshot.pieces.length
      ? edition.snapshot.pieces
      : fixturePieces
  return (
    <>
      <Splash />
      <Tally />
      <Edition {...edition} pieces={pieces} own={ownPick(pieces, edition.snapshot)} days={(dates || []).slice(0, 14)} week={week} />
    </>
  )
}
