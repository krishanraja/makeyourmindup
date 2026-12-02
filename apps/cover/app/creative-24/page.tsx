import { SectionPage } from '@/components/edition/SectionPage'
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
    <p className="section-dek">How the share prices of 24 big creative companies moved, from Disney and Netflix to Spotify and Nintendo.</p>
    <section className="method"><h2>How the average works</h2>
      <p>Each company in the table starts with the same weight. The index starts at 100 on the first shared observation of the rolling month. A market holiday carries forward the last available price. A company without an opening price in the first week sits out that series.</p>
      <p>The Edition uses Yahoo Finance daily closes and the latest available quote. The morning run is scheduled for 06:00 UTC, with a price refresh at 15:00 UTC. Day and month moves are percentage changes in price.</p>
    </section>
    {!live && <p className="section-empty">Last stored prices: {snapshot.ticker.as_of || snapshot.edition_date}. They update with the next published edition.</p>}
    {snapshot ? <MarketTable index={snapshot.ticker.index} stocks={Object.entries(snapshot.ticker.stocks)} asOf={snapshot.ticker.as_of} />
      : <p>Constituent prices are currently unavailable.</p>}
  </SectionPage>
}
