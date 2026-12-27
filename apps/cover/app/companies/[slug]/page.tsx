import { notFound } from 'next/navigation'
import { CompanyMap } from '@/components/companies/CompanyMap'
import { CompanyStories } from '@/components/companies/CompanyParts'
import { JoinBox } from '@/components/companies/JoinBox'
import { NumberRows } from '@/components/numbers/NumberParts'
import { WithAnswers } from '@/components/own/WithAnswers'
import { SectionPage } from '@/components/edition/SectionPage'
import { NameSheet } from '@/components/pictures/Pictures'
import { Save } from '@/components/saves/Save'
import { Tally } from '@/components/Tally'
import { COPY, companyPath, fill } from '@/lib/companies'
import { companyPages } from '@/lib/company-pages'
import { fullDate } from '@/lib/desks'
import { absolute, missingPage, pageMeta, publication, publisher } from '@/lib/discovery'
import { numberPages } from '@/lib/number-pages'
import { COPY as NUMBERS, forCompany } from '@/lib/numbers'
import { headlinePicture } from '@/lib/picture-pages'
import { sendingUntil } from '@/lib/sending'
import '@/components/companies/companies.css'

export const revalidate = 900
export const generateStaticParams = async () => (await companyPages())?.companies.map(c => ({ slug: c.slug })) ?? []

type Props = { params: Promise<{ slug: string }> }
/** The company, or null when it has no page. With no good read at all this throws, so the last page drawn stays up: a
 *  feed that did not answer must never look like a company that vanished. */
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
  const numbers = forCompany(await numberPages(), company.slug)
  const url = absolute(companyPath(company.slug)), title = fill(COPY.company.title, words)
  return <SectionPage title={title} crumb={{ name: company.name, path: companyPath(company.slug) }} subscribeHref="/?subscribe&from=mym&src=company"
    nodes={[{
      '@type': 'CollectionPage', '@id': url, url, name: title, mentions: { '@type': 'Organization', name: company.name }, publisher,
      mainEntity: { '@type': 'ItemList', numberOfItems: company.stories.length, itemListElement: company.stories.map((s, i) => ({ '@type': 'ListItem', position: i + 1, url: s.href.startsWith('/') ? absolute(s.href) : s.href, name: s.headline })) },
    }]}>
    <Tally />
    <p className="section-dek co-dek">{fill(COPY.company.dek, words)}</p>
    <Save it={{ id: 'company:' + company.slug, title: company.name, by: 'makeyourmindup', href: companyPath(company.slug), day: company.stories[0]?.day }} place="company" />
    <NameSheet data={await headlinePicture()} slug={company.slug} />
    <CompanyMap company={company} />
    <WithAnswers until={await sendingUntil()} ids={company.stories.map(s => s.id)}><CompanyStories company={company} /></WithAnswers>
    {numbers.length > 0 && <section><h2>{NUMBERS.company}</h2><NumberRows numbers={numbers} /><p className="co-all"><a href="/numbers">{NUMBERS.all}</a></p></section>}
    <JoinBox />
    <p className="co-all"><a href="/companies">{COPY.company.all}</a></p>
  </SectionPage>
}
