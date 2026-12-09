import { SectionPage } from '@/components/edition/SectionPage'
import { Tally } from '@/components/Tally'
import { WeekCards } from '@/components/edition/WeekCards'
import { StoryList } from '@/components/edition/StoryList'
import { deskEdition } from '@/lib/desk-edition'
import { deskKeys, desks } from '@/lib/desks'
import { pageMeta, publication } from '@/lib/discovery'
import { latestEdition } from '@/lib/published'
import { deskFeedPath, myDesksOn } from '@/lib/my-desks'
import { FollowDesk } from '@/components/edition/MyDesks'

export const revalidate = 900
export const dynamicParams = false
export const generateStaticParams = () => deskKeys.map(key => ({ desk: desks[key].slug }))

type Props = { params: Promise<{ desk: string }> }
export async function generateMetadata({ params }: Props) {
  const { desk, key, stories } = await deskEdition((await params).desk)
  const path = '/' + desk.slug
  const lead = stories[0]
  const card = path + '/opengraph-image' + (lead ? '?v=' + encodeURIComponent(lead.date + '-' + lead.item.id) : '')
  const meta = pageMeta(path, 'AI in ' + desk.subject + ': the news | ' + publication,
    'Daily reporting on how AI affects ' + desk.beat + ', with source links.',
    card, lead?.item.headline)
  // The desk's own feed (Build 6), announced only while it answers (lib/my-desks.ts).
  if (!myDesksOn()) return meta
  return { ...meta, alternates: { ...meta.alternates, types: { 'application/rss+xml': [{ url: deskFeedPath(key), title: 'AI in ' + desk.subject }] } } }
}

export default async function Page({ params }: Props) {
  const [{ desk, key, stories, latest }, current] = await Promise.all([deskEdition((await params).desk), latestEdition()])
  const snapshot = current || latest
  const room = snapshot?.subsectors.find(r => r.key === key)
  // Share prices left the reader's path on 3 Dec 2026 (Krish: "Nobody cares about share prices, they care about what
  // that means for them"); the desk is its stories. /creative-24 stays live for links already out there.
  return <SectionPage title={'AI in ' + desk.subject} crumb={{ name: desk.label, path: '/' + desk.slug }}>
    <Tally />
    {room?.line && <p className="section-dek">{room.line}</p>}
    {snapshot && <WeekCards snapshot={snapshot} desk={key} variant="page" />}
    {myDesksOn() && <FollowDesk desk={key} />}
    <section><h2>From the last 14 editions</h2>
      {stories.length ? <StoryList stories={stories} /> : <p>No published stories are available for this desk.</p>}
    </section>
  </SectionPage>
}
