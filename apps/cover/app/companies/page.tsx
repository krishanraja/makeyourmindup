import { CompanyRows } from '@/components/companies/CompanyParts'
import { SectionPage } from '@/components/edition/SectionPage'
import { Tally } from '@/components/Tally'
import { COPY, fill } from '@/lib/companies'
import { COPY as NUMBERS } from '@/lib/numbers'
import { companyPages } from '@/lib/company-pages'
import { fullDate } from '@/lib/desks'
import { pageMeta, publication } from '@/lib/discovery'
import '@/components/companies/companies.css'
import '@/components/pictures/pictures.css'

export const revalidate = 900
export const metadata = pageMeta('/companies', COPY.index.metaTitle + ' | ' + publication, COPY.index.description)

export default async function Page() {
  const all = await companyPages()
  // Once the site is running, no answer means keep the page that is up. Only a build has nothing to keep.
  if (!all && process.env.NEXT_PHASE !== 'phase-production-build') throw new Error('The editions could not be read')
  return <SectionPage title={COPY.index.title} crumb={{ name: COPY.index.title, path: '/companies' }} subscribeHref="/?subscribe&from=mym&src=company">
    <Tally />
    {all?.companies.length ? <>
      <p className="section-dek co-dek">{fill(COPY.index.dek, { since: fullDate(all.since) })}</p>
      <CompanyRows companies={all.companies} />
      <p className="co-all"><a href="/numbers">{NUMBERS.all}</a></p>
    </> : <p className="section-empty">{COPY.index.unavailable} <a href="/companies">Try again</a> or <a href="/editions">choose an edition</a>.</p>}
  </SectionPage>
}
