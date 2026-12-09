import { SectionPage } from '@/components/edition/SectionPage'
import { Tally } from '@/components/Tally'
import { MarketTable } from '@/components/edition/MarketTable'
import { absolute, indexDescription, pageMeta, publication, publisher } from '@/lib/discovery'
import { latestEdition } from '@/lib/published'
import { loadEdition } from '@/lib/hub'

export const revalidate = 900
const path = '/creative-24'
export const metadata = pageMeta(path, 'Creative 24: the creative industries stock index | ' + publication, indexDescription, '/creative-24/opengraph-image', 'The Creative 24')

export default async function Page() {
  const live = await latestEdition()
  // Until an edition is published, show the last stored closes with their date, never an empty table.
  const snapshot = live || (await loadEdition()).snapshot
  const dataset = {
    '@type': 'Dataset', '@id': absolute(path + '#dataset'), url: absolute(path),
    name: 'Creative 24', description: indexDescription, creator: publisher, publisher,
    measurementTechnique: 'Equal starting weights, rebased to 100 over a rolling month',
    variableMeasured: ['Index level', 'Daily percentage change', 'Monthly percentage change'],
    ...(live && { dateModified: live.generated_at, keywords: Object.keys(live.ticker.stocks) }),
  }
  return <SectionPage title="Creative business shares" crumb={{ name: 'Creative business shares', path }} nodes={[dataset]}>
    <Tally />
    <p className="section-dek">How the share prices of 24 big creative companies moved, from Disney and Netflix to Spotify and Nintendo.</p>
    <section className="method"><h2>How the average works</h2>
      <p>Each of the 24 companies counts the same, so a small company moves the average as much as a giant. The average starts at 100 a month ago, so 102 means prices are up 2% on a month ago. On a day a market is shut, a company keeps its last price.</p>
      <p>Prices come from Yahoo Finance: each company's latest price, checked at 06:00 and 15:00 UTC. They are delayed, and none of this is investment advice.</p>
    </section>
    {!live && <p className="section-empty">Last stored prices: {snapshot.ticker.as_of || snapshot.edition_date}. They update with the next published edition.</p>}
    {snapshot ? <MarketTable index={snapshot.ticker.index} stocks={Object.entries(snapshot.ticker.stocks)} asOf={snapshot.ticker.as_of} />
      : <p>Constituent prices are currently unavailable.</p>}
  </SectionPage>
}
