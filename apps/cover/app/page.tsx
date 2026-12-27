import Edition from '@/components/edition/Edition'
import { WithAnswers } from '@/components/own/WithAnswers'
import { SectionPage } from '@/components/edition/SectionPage'
import { InlineSubscription } from '@/components/edition/Subscribe'
import { Splash } from '@/components/Splash'
import { Tally } from '@/components/Tally'
import { articles } from '@/lib/articles'
import { latestPosts, postKey, withPosts } from '@/lib/rss'
import { pageMeta, publication } from '@/lib/discovery'
import { SITE } from '@/lib/content'
import { archiveDates, issueDays, latestEdition, latestLead, today } from '@/lib/published'
import { ownPick } from '@/lib/edition'
import { sendingUntil } from '@/lib/sending'

export const revalidate = 900

export async function generateMetadata() {
  const lead = await latestLead()
  const version = '?v=' + (lead ? encodeURIComponent(lead.date + '-' + lead.story.item.id) : 'brand')
  return pageMeta('/', SITE.meta.title, SITE.meta.description, '/opengraph-image' + version,
    lead?.story.item.headline || publication + '. Creativity, AI and money, simplified.', '/twitter-image' + version)
}

export default async function Page() {
  const [snapshot, posts, dates, until] = await Promise.all([
    latestEdition(), latestPosts(12).catch(() => []), archiveDates(), sendingUntil(),
  ])
  if (!snapshot) return (
    <SectionPage title="The Edition is temporarily unavailable" subscribeHref="#subscribe">
      <p className="section-dek">We couldn’t load a verified edition. <a href="/">Try again</a> or browse the <a href="/editions">Edition archive</a>.</p>
      {posts.length > 0 && <section>
        <h2>Recent pieces</h2>
        <ul className="issue-links">{posts.slice(0, 3).map(p => <li key={p.link}><a href={p.link}>{p.title}</a></li>)}</ul>
      </section>}
      <InlineSubscription sendingUntil={until} />
    </SectionPage>
  )
  const catalogue = new Map(snapshot.pieces.map(p => [postKey(p.link), p]))
  // Join the newest eligible post to its own catalogue entry. A missed run cannot
  // pull a piece from a later day into the older edition.
  const eligible = articles(posts, snapshot.edition_date)
  const pieces = eligible.length ? eligible.map(p => {
    const match = catalogue.get(postKey(p.link))
    return { ...p, series: p.series || match?.series, image: p.image || match?.image }
  }) : withPosts(snapshot.pieces, eligible)
  return (
    <>
      <Splash />
      <Tally />
      <WithAnswers until={until} ids={snapshot.items.map(i => i.id)}><Edition snapshot={snapshot} isFixture={false} sendingUntil={until} pieces={pieces} own={ownPick(pieces, snapshot)}
        current={snapshot.edition_date === today()} {...issueDays(dates, snapshot.edition_date)} /></WithAnswers>
    </>
  )
}
