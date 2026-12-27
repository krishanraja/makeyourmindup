import type { Metadata } from 'next'
import { OwnPage } from '@/components/own/OwnPage'
import { SectionPage } from '@/components/edition/SectionPage'
import { Tally } from '@/components/Tally'
import copy from '@/content/your-answers.json'
import { laterStories } from '@/lib/company-pages'
import { CONFIG } from '@/lib/content'
import { publication } from '@/lib/discovery'
import { sendingUntil } from '@/lib/sending'
import '@/components/companies/companies.css'
import '@/components/pictures/pictures.css'
import '@/components/own/own.css'

// A reader's own answers. The server sends the same page to everyone and never learns what is on it, so it is kept out
// of search, the sitemap and the Markdown copies: to anybody else it is empty.
export const revalidate = 900
export const metadata: Metadata = { title: copy.page.title + ' | ' + publication, robots: { index: false }, alternates: { canonical: null } }

export default async function Page() {
  const [later, until] = await Promise.all([laterStories(), sendingUntil()])
  return <SectionPage title={copy.page.title} subscribeHref="/?subscribe&from=mym&src=your-answers">
    <Tally />
    <OwnPage later={later} until={until} site={CONFIG.siteUrl} />
    <noscript><p className="section-dek">{copy.page.dek} {copy.page.scripts}</p></noscript>
  </SectionPage>
}
