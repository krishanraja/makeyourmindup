import { JoinBox } from '@/components/companies/JoinBox'
import { SectionPage } from '@/components/edition/SectionPage'
import { HeadlineTable } from '@/components/pictures/HeadlineTable'
import { HeadlineSheet } from '@/components/pictures/Pictures'
import { Tally } from '@/components/Tally'
import { companyPages } from '@/lib/company-pages'
import { deskKeys, desks, fullDate } from '@/lib/desks'
import { absolute, pageMeta, publication, publisher } from '@/lib/discovery'
import { COPY as NUMBERS } from '@/lib/numbers'
import { headlinePicture } from '@/lib/picture-pages'
import { COPY, HEADLINES_PATH, headlinesFor } from '@/lib/pictures'
import '@/components/companies/companies.css'

export const revalidate = 900
const c = COPY.headlines
export const metadata = pageMeta(HEADLINES_PATH, c.metaTitle + ' | ' + publication, c.description)

export default async function Page() {
  const [data, companies] = await Promise.all([headlinePicture(), companyPages()]), url = absolute(HEADLINES_PATH)
  if (!data && process.env.NEXT_PHASE !== 'phase-production-build') throw new Error('The headlines could not be read')
  return <SectionPage title={c.pageTitle} crumb={{ name: c.pageTitle, path: HEADLINES_PATH }} subscribeHref="/?subscribe&from=mym&src=numbers" paper="mint"
    nodes={data ? [{ '@type': 'Dataset', '@id': url, url, name: c.metaTitle, description: c.description, creator: publisher, publisher, temporalCoverage: data.days[0] + '/' + data.days[data.days.length - 1], variableMeasured: c.metaTitle }] : []}
    sheets={<HeadlineSheet data={data && headlinesFor(data, 34)} rooms={deskKeys.map(key => ({ key, label: desks[key].label }))} place="page" most={34} />}>
    <Tally />
    {data ? <><p className="section-dek">{c.updated.replace('{day}', fullDate(data.days[data.days.length - 1]))}</p><HeadlineTable data={data} pages={companies?.companies.map(x => x.slug) ?? []} /><JoinBox src="numbers" /></>
      : <p className="section-empty">{c.unavailable} <a href={HEADLINES_PATH}>Try again</a>.</p>}
    <p className="co-all"><a href="/numbers">{NUMBERS.all}</a></p>
  </SectionPage>
}
