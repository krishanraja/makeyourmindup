import { SectionPage } from '@/components/edition/SectionPage'
import { NumberRows } from '@/components/numbers/NumberParts'
import { Tally } from '@/components/Tally'
import { WeekCards } from '@/components/edition/WeekCards'
import { StoryList } from '@/components/edition/StoryList'
import { deskEdition } from '@/lib/desk-edition'
import { COPY, companyPath, inRoom } from '@/lib/companies'
import { companyPages } from '@/lib/company-pages'
import { deskKeys, desks } from '@/lib/desks'
import { pageMeta, publication } from '@/lib/discovery'
import { numberPages } from '@/lib/number-pages'
import { COPY as NUMBERS, forRoom } from '@/lib/numbers'
import { latestEdition, today } from '@/lib/published'
import '@/components/companies/companies.css'

export const revalidate = 900
export const dynamicParams = false
export const generateStaticParams = () => deskKeys.map(key => ({ desk: desks[key].slug }))

type Props = { params: Promise<{ desk: string }> }
export async function generateMetadata({ params }: Props) {
  const { desk, stories } = await deskEdition((await params).desk)
  const path = '/' + desk.slug
  const lead = stories[0]
  const card = path + '/opengraph-image' + (lead ? '?v=' + encodeURIComponent(lead.date + '-' + lead.item.id) : '')
  return pageMeta(path, 'AI in ' + desk.subject + ': the news | ' + publication,
    'Daily reporting on how AI affects ' + desk.beat + ', with source links.',
    card, lead?.item.headline)
}

export default async function Page({ params }: Props) {
  const [{ desk, key, stories, latest, incomplete }, current, all, measured] = await Promise.all([deskEdition((await params).desk), latestEdition(), companyPages(), numberPages()])
  const cast = inRoom(all, key), numbers = forRoom(measured, key)
  const snapshot = current || latest
  const room = snapshot?.subsectors.find(r => r.key === key)
  // Share prices left the reader's path on 3 Dec 2026 (Krish: "Nobody cares about share prices, they care about what
  // that means for them"); the desk is its stories. /creative-24 stays live for links already out there.
  return <SectionPage title={'AI in ' + desk.subject} crumb={{ name: desk.label, path: '/' + desk.slug }}>
    <Tally />
    {room?.line && <p className="section-dek">{room.line}</p>}
    {snapshot && <WeekCards current={snapshot.edition_date === today()} snapshot={snapshot} desk={key} variant="page" />}
    {cast.length > 0 && <section><h2>{COPY.desk}</h2>
      <ul className="co-desk">{cast.map(c => <li key={c.slug}><a href={companyPath(c.slug)}>{c.name}</a></li>)}</ul>
    </section>}
    {numbers.length > 0 && <section><h2>{NUMBERS.desk}</h2><NumberRows numbers={numbers} /><p className="co-all"><a href="/numbers">{NUMBERS.all}</a></p></section>}
    <section><h2>From the last 14 editions</h2>
      {incomplete && <p className="section-empty">Some editions could not be checked. <a href={'/' + desk.slug}>Try again</a>.</p>}
      {stories.length ? <StoryList stories={stories} /> : !incomplete && <p>No stories for this industry in these editions. <a href="/">Read all industries</a>.</p>}
    </section>
  </SectionPage>
}
