import { SectionPage } from '@/components/edition/SectionPage'
import { Tally } from '@/components/Tally'
import { MarketTable } from '@/components/edition/MarketTable'
import { ShareSheet } from '@/components/pictures/Pictures'
import { sharePicture } from '@/lib/picture-pages'
import { absolute, indexDescription, pageMeta, publication, publisher } from '@/lib/discovery'
import { latestEdition } from '@/lib/published'

export const revalidate = 900
const path = '/creative-24'
export const metadata = pageMeta(path, 'Creative 24: the creative industries stock index | ' + publication, indexDescription, '/creative-24/opengraph-image', 'The Creative 24')

export default async function Page() {
  const [snapshot, shares] = await Promise.all([latestEdition(), sharePicture()])
  const dataset = {
    '@type': 'Dataset', '@id': absolute(path + '#dataset'), url: absolute(path),
    name: 'Creative 24', description: indexDescription, creator: publisher, publisher,
    measurementTechnique: 'Equal starting weights, rebased to 100 over a rolling month',
    variableMeasured: ['Index level', 'Daily percentage change', 'Monthly percentage change'],
    ...(snapshot && { dateModified: snapshot.generated_at, keywords: Object.keys(snapshot.ticker.stocks) }),
  }
  return <SectionPage paper="mint" title="Creative business shares" crumb={{ name: 'Creative business shares', path }} nodes={[dataset]} sheets={<ShareSheet shares={shares} place="page" />}>
    <Tally />
    <p className="section-dek">How the share prices of 24 big creative companies moved, from Disney and Netflix to Spotify and Nintendo.</p>
    <section className="method"><h2>How the average works</h2>
      <p>Each of the 24 companies counts the same, so a small company moves the average as much as a giant. The average starts at 100 a month ago, so 102 means prices are up 2% on a month ago. On a day a market is shut, a company keeps its last price.</p>
      <p>Prices come from Yahoo Finance: each company's latest price, checked at 06:00 and 15:00 UTC. They are delayed, and none of this is investment advice.</p>
    </section>
    {snapshot ? <MarketTable index={snapshot.ticker.index} stocks={Object.entries(snapshot.ticker.stocks)} asOf={snapshot.ticker.as_of} />
      : <p className="section-empty">Prices are temporarily unavailable. <a href="/creative-24">Try again</a>.</p>}
  </SectionPage>
}
