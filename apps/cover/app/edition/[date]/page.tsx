import { notFound } from 'next/navigation'
import { SectionPage } from '@/components/edition/SectionPage'
import Edition from '@/components/edition/Edition'
import { fixturePieces } from '@/lib/hub'
import { ownPick } from '@/lib/edition'
import { StructuredData } from '@/components/StructuredData'
import { Tally } from '@/components/Tally'
import { editionPath, fullDate } from '@/lib/desks'
import { breadcrumbs, editionSchema, pageMeta, publication } from '@/lib/discovery'
import { recut } from '@/lib/edition'
import { archiveDates, datedEdition, recentEditions } from '@/lib/published'
import { weekItems } from '@/lib/edition'
import { myDesksOn } from '@/lib/my-desks'
import { latestPosts, withPosts } from '@/lib/rss'

export const revalidate = 3600
export async function generateStaticParams() {
  return (await archiveDates() || []).slice(0, 1).map(date => ({ date }))
}

type Props = { params: Promise<{ date: string }> }
export async function generateMetadata({ params }: Props) {
  const { date } = await params
  const s = await datedEdition(date).catch(() => undefined)
  if (s === undefined) return { ...pageMeta(editionPath(date), 'Edition unavailable | ' + publication,
    'The published edition is temporarily unavailable.'), robots: { index: false } }
  if (!s) notFound()
  const lead = recut(s, 'all').lead.item
  const path = editionPath(date)
  return pageMeta(path, fullDate(date) + ': ' + lead.headline + ' | ' + publication, lead.dek, path + '/opengraph-image', lead.headline)
}

export default async function Page({ params }: Props) {
  const { date } = await params
  const snapshot = await datedEdition(date).catch(() => undefined)
  if (snapshot === undefined) return <SectionPage title={fullDate(date)} crumb={{ name: fullDate(date), path: editionPath(date) }}>
    <p>This edition is temporarily unavailable.</p>
  </SectionPage>
  if (!snapshot) notFound()
  // The hub's pieces carry no summary or cover: Substack's own post fills them, and a Substack outage leaves the page as it was.
  const posts = await latestPosts(12).catch(() => [])
  const pieces = snapshot.pieces.length ? withPosts(snapshot.pieces, posts) : fixturePieces
  // Ask about this week reads the seven days up to this edition (Build 6), only while My desks is on.
  const week = myDesksOn() ? weekItems([snapshot, ...(await recentEditions().catch(() => []))], snapshot.edition_date) : []
  return <>
    <Tally />
    <StructuredData nodes={[
      breadcrumbs({ name: 'Edition archive', path: '/editions' }, { name: fullDate(date), path: editionPath(date) }),
      editionSchema(snapshot),
    ]} />
    <Edition snapshot={snapshot} isFixture={false} pieces={pieces} own={ownPick(pieces, snapshot)} week={week} dated days={(await archiveDates() || []).slice(0, 14)} />
  </>
}
