import { JoinBox } from '@/components/companies/JoinBox'
import { SectionPage } from '@/components/edition/SectionPage'
import { NumberRows } from '@/components/numbers/NumberParts'
import { HeadlineSheet, ToolSheet } from '@/components/pictures/Pictures'
import { Tally } from '@/components/Tally'
import { absolute, pageMeta, publication, publisher } from '@/lib/discovery'
import { deskKeys, desks } from '@/lib/desks'
import { headlinePicture, toolPicture } from '@/lib/picture-pages'
import { headlinesFor } from '@/lib/pictures'
import { numberPages } from '@/lib/number-pages'
import { COPY, numberPath } from '@/lib/numbers'
import '@/components/companies/companies.css'

export const revalidate = 900
export const metadata = pageMeta('/numbers', COPY.index.metaTitle + ' | ' + publication, COPY.index.description)

export default async function Page() {
  const [all, headlines, tools] = await Promise.all([numberPages(), headlinePicture(), toolPicture()])
  // Once the site is running, no answer means keep the page that is up. Only a build has nothing to keep.
  if (!all && process.env.NEXT_PHASE !== 'phase-production-build') throw new Error('The numbers could not be read')
  const url = absolute('/numbers')
  return <SectionPage title={COPY.index.title} crumb={{ name: COPY.index.title, path: '/numbers' }} subscribeHref="/?subscribe&from=mym&src=numbers" paper="mint"
    nodes={all?.length ? [{ '@type': 'CollectionPage', '@id': url, url, name: COPY.index.metaTitle, publisher,
      mainEntity: { '@type': 'ItemList', numberOfItems: all.length, itemListElement: all.map((n, i) => ({ '@type': 'ListItem', position: i + 1, url: absolute(numberPath(n.slug)), name: n.question })) } }] : []}>
    <Tally />
    {all?.length ? <>
      <p className="section-dek">{COPY.index.dek}</p>
      <div className="nu-lead"><NumberRows numbers={all} /></div>
      <HeadlineSheet data={headlines && headlinesFor(headlines, 14)} rooms={deskKeys.map(key => ({ key, label: desks[key].label }))} place="page" most={14} more />
      <ToolSheet tools={tools} place="page" more />
      <JoinBox src="numbers" />
    </> : <p className="section-empty">{COPY.index.unavailable} <a href="/numbers">Try again</a> or <a href="/editions">choose an edition</a>.</p>}
  </SectionPage>
}
