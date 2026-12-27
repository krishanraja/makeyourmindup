import { JoinBox } from '@/components/companies/JoinBox'
import { SectionPage } from '@/components/edition/SectionPage'
import { ToolSheet } from '@/components/pictures/Pictures'
import { ToolTable } from '@/components/pictures/ToolTable'
import { Tally } from '@/components/Tally'
import { absolute, pageMeta, publication, publisher } from '@/lib/discovery'
import { COPY as NUMBERS } from '@/lib/numbers'
import { toolPicture } from '@/lib/picture-pages'
import { COPY, TOOLS_PATH } from '@/lib/pictures'
import '@/components/companies/companies.css'

export const revalidate = 900
const c = COPY.tools
export const metadata = pageMeta(TOOLS_PATH, c.metaTitle + ' | ' + publication, c.description)

export default async function Page() {
  const tools = await toolPicture(), url = absolute(TOOLS_PATH)
  if (!tools && process.env.NEXT_PHASE !== 'phase-production-build') throw new Error('The prices could not be read')
  return <SectionPage title={c.pageTitle} crumb={{ name: c.pageTitle, path: TOOLS_PATH }} subscribeHref="/?subscribe&from=mym&src=numbers" paper="mint"
    nodes={tools ? [{ '@type': 'Dataset', '@id': url, url, name: c.metaTitle, description: c.description, creator: publisher, publisher, variableMeasured: 'Price a month', dateModified: tools.flatMap(t => t.plans.map(p => p.seen)).sort().pop() }] : []}
    sheets={<ToolSheet tools={tools} place="page" />}>
    <Tally />
    {tools ? <><ToolTable tools={tools} /><JoinBox src="numbers" /></> : <p className="section-empty">{c.unavailable} <a href={TOOLS_PATH}>Try again</a>.</p>}
    <p className="co-all"><a href="/numbers">{NUMBERS.all}</a></p>
  </SectionPage>
}
