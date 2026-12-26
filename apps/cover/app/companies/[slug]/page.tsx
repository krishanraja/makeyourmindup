import { notFound } from 'next/navigation'
import { CompanyMap } from '@/components/companies/CompanyMap'
import { CompanyMoves, CompanyStories, CompanyWords } from '@/components/companies/CompanyParts'
import { JoinBox } from '@/components/companies/JoinBox'
import { SectionPage } from '@/components/edition/SectionPage'
import { Tally } from '@/components/Tally'
import { COPY, companyPath, fill, storyHref } from '@/lib/companies'
import { companyPages } from '@/lib/company-pages'
import { fullDate } from '@/lib/desks'
import { absolute, missingPage, pageMeta, publication, publisher } from '@/lib/discovery'
import '@/components/companies/companies.css'

export const revalidate = 900
export const generateStaticParams = async () => (await companyPages())?.companies.map(c => ({ slug: c.slug })) ?? []

type Props = { params: Promise<{ slug: string }> }
/** The company, or null when it has no page. When the editions cannot be read this throws, so the last good page stays
 *  up: a failed read must never look like a company that vanished. */
async function find(params: Props['params']) {
  const all = await companyPages()
  if (!all) throw new Error('The editions could not be read')
  const { slug } = await params
  const company = all.companies.find(c => c.slug === slug)
  return company ? { company, words: { name: company.name, count: company.stories.length, since: fullDate(all.since) } } : null
}

export async function generateMetadata({ params }: Props) {
  const found = await find(params)
  return found ? pageMeta(companyPath(found.company.slug), fill(COPY.company.metaTitle, found.words) + ' | ' + publication, fill(COPY.company.description, found.words))
    : missingPage('Company not found')
}

export default async function Page({ params }: Props) {
  const found = await find(params)
  if (!found) notFound()
  const { company, words } = found
  const url = absolute(companyPath(company.slug)), title = fill(COPY.company.title, words)
  return <SectionPage title={title} crumb={{ name: company.name, path: companyPath(company.slug) }} subscribeHref="/?subscribe&from=mym&src=company"
    nodes={[{
      '@type': 'CollectionPage', '@id': url, url, name: title, about: { '@type': 'Organization', name: company.name }, publisher,
      mainEntity: { '@type': 'ItemList', numberOfItems: company.stories.length, itemListElement: company.stories.map((s, i) => ({ '@type': 'ListItem', position: i + 1, url: absolute(storyHref(s)), name: s.item.headline })) },
    }]}>
    <Tally />
    <p className="section-dek co-dek">{fill(COPY.company.dek, words)}</p>
    <CompanyMap company={company} />
    <CompanyStories company={company} />
    <JoinBox />
    <CompanyWords company={company} />
    <CompanyMoves company={company} />
    <p className="co-all"><a href="/companies">{COPY.company.all}</a></p>
  </SectionPage>
}
