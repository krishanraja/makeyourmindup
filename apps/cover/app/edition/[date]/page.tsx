import { MissingEdition } from '@/components/edition/MissingEdition'
import { sendingUntil } from '@/lib/sending'
import { WithAnswers } from '@/components/own/WithAnswers'
import { SectionPage } from '@/components/edition/SectionPage'
import Edition from '@/components/edition/Edition'
import { ownPick } from '@/lib/edition'
import { StructuredData } from '@/components/StructuredData'
import { Tally } from '@/components/Tally'
import { editionPath, fullDate } from '@/lib/desks'
import { breadcrumbs, editionSchema, missingPage, pageMeta, publication } from '@/lib/discovery'
import { recut } from '@/lib/edition'
import { archiveDates, datedEdition, issueDays, today } from '@/lib/published'
import { latestPosts, withPosts } from '@/lib/rss'

export const revalidate = 900
export async function generateStaticParams() {
  return (await archiveDates() || []).slice(0, 1).map(date => ({ date }))
}

type Props = { params: Promise<{ date: string }> }
export async function generateMetadata({ params }: Props) {
  const { date } = await params
  const s = await datedEdition(date).catch(() => undefined)
  if (s === undefined) return { ...pageMeta(editionPath(date), 'Edition unavailable | ' + publication,
    'The published edition is temporarily unavailable.'), robots: { index: false } }
  if (!s) return missingPage('Edition not found')
  const lead = recut(s, 'all').lead.item
  const path = editionPath(date)
  return pageMeta(path, fullDate(date) + ': ' + lead.headline + ' | ' + publication, lead.dek, path + '/opengraph-image', lead.headline)
}

export default async function Page({ params }: Props) {
  const { date } = await params
  const snapshot = await datedEdition(date).catch(() => undefined)
  if (snapshot === undefined) return <SectionPage title={fullDate(date)} crumb={{ name: fullDate(date), path: editionPath(date) }}>
    <p className="section-empty">This edition is temporarily unavailable. <a href={editionPath(date)}>Try again</a> or <a href="/editions">choose another edition</a>.</p>
  </SectionPage>
  if (!snapshot) return <MissingEdition />
  // The hub's pieces carry no summary or cover: Substack's own post fills them, and a Substack outage leaves the page as it was.
  const [posts, until, dates] = await Promise.all([latestPosts(12).catch(() => []), sendingUntil(), archiveDates()])
  const pieces = withPosts(snapshot.pieces, posts)
  return <>
    <Tally />
    <StructuredData nodes={[
      breadcrumbs({ name: 'Edition archive', path: '/editions' }, { name: fullDate(date), path: editionPath(date) }),
      editionSchema(snapshot),
    ]} />
    <WithAnswers until={until} ids={snapshot.items.map(i => i.id)}><Edition snapshot={snapshot} sendingUntil={until} isFixture={false} pieces={pieces} own={ownPick(pieces, snapshot)} dated current={date === today()} {...issueDays(dates, date)} /></WithAnswers>
  </>
}
