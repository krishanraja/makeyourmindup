import { notFound } from 'next/navigation'
import { JoinBox } from '@/components/companies/JoinBox'
import { SectionPage } from '@/components/edition/SectionPage'
import { NumberChart } from '@/components/numbers/NumberChart'
import { NumberStories, NumberTable } from '@/components/numbers/NumberParts'
import { Save } from '@/components/saves/Save'
import { Tally } from '@/components/Tally'
import { companyPath } from '@/lib/companies'
import { companyPages, pastEditions } from '@/lib/company-pages'
import { absolute, missingPage, pageMeta, publication, publisher } from '@/lib/discovery'
import { numberPages } from '@/lib/number-pages'
import { COPY, newest, numberPath, says, sourced, storiesFor, storiesTitle, yearAgo } from '@/lib/numbers'
import { written } from '@/lib/number-format'
import '@/components/companies/companies.css'

export const revalidate = 900
export const generateStaticParams = async () => (await numberPages())?.map(n => ({ slug: n.slug })) ?? []

type Props = { params: Promise<{ slug: string }> }
/** The number, or null when there is no such page. With no good read at all this throws, so the last page drawn stays
 *  up: a feed that did not answer must never look like a number that vanished. */
async function find(params: Props['params']) {
  const all = await numberPages()
  if (!all) throw new Error('The numbers could not be read')
  const { slug } = await params
  return all.find(n => n.slug === slug) ?? null
}

export async function generateMetadata({ params }: Props) {
  const n = await find(params)
  return n ? pageMeta(numberPath(n.slug), n.question + ' | ' + publication, says(n) + ' ' + sourced(n) + ' ' + n.producer + '.') : missingPage('Number not found')
}

export default async function Page({ params }: Props) {
  const n = await find(params)
  if (!n) notFound()
  const [editions, companies] = await Promise.all([n.stories ? pastEditions().catch(() => []) : [], n.companies ? companyPages() : null])
  const stories = storiesFor(n, editions), url = absolute(numberPath(n.slug))
  const [before, after] = n.terms.split('{licence}') as [string, string?]
  const linked = (companies?.companies ?? []).filter(c => n.companies?.includes(c.slug))
  return <SectionPage title={n.question} question crumb={{ name: n.name, path: numberPath(n.slug) }} subscribeHref="/?subscribe&from=mym&src=numbers" paper="mint"
    nodes={[{ '@type': 'Dataset', '@id': url, url, name: n.name, description: n.counts, isBasedOn: n.url, creator: n.from ? publisher : { '@type': 'Organization', name: n.producer }, includedInDataCatalog: { '@type': 'DataCatalog', name: COPY.index.metaTitle, url: absolute('/numbers'), publisher },
      temporalCoverage: n.days[0] + '/' + newest(n), variableMeasured: n.lines.map(l => l.label) }]}>
    <Tally />
    <p className="section-dek nu-says">{says(n)}</p>
    {yearAgo(n) && <p className="nu-was">{yearAgo(n)}</p>}
    <Save it={{ id: 'number:' + n.slug, title: n.question, by: n.producer, href: numberPath(n.slug), day: newest(n), fig: written(n.lines[0].now, n.unit) }} place="number" />
    <NumberChart days={n.days} lines={n.lines.map(({ label, values }) => ({ label, values }))} unit={n.unit} week={n.unit === 'count'} hint={n.unit === 'count' ? COPY.slideWeek : COPY.slide} name={n.name} of={n.unit === 'index' ? COPY.of100 : undefined} />
    <NumberTable n={n} />
    <div className="nu-facts">
      <section><h2>{COPY.counts}</h2><p>{n.counts}</p></section>
      <section><h2>{COPY.leaves}</h2><p>{n.leaves}</p></section>
      <section><h2>{sourced(n)}</h2><p><a href={n.url}>{n.producer}</a>. {before}{after !== undefined && <><a href={COPY.licence.url}>{COPY.licence.text}</a>{after}</>}</p></section>
    </div>
    {linked.length > 0 && <section><h2>{COPY.linked}</h2><ul className="co-desk">{linked.map(c => <li key={c.slug}><a href={companyPath(c.slug)}>{c.name}</a></li>)}</ul></section>}
    {stories.length > 0 && <NumberStories title={storiesTitle(n)} stories={stories} />}
    <JoinBox src="numbers" />
    <p className="co-all"><a href="/numbers">{COPY.all}</a></p>
  </SectionPage>
}
