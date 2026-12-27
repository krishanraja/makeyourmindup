import type { Metadata } from 'next'
import { SectionPage } from '@/components/edition/SectionPage'
import { SavedPage } from '@/components/saves/SavedPage'
import { Tally } from '@/components/Tally'
import copy from '@/content/saves.json'
import { brainOpen } from '@/lib/brain-door'
import { BRAIN_NAME } from '@/lib/brain-name'
import { CONFIG } from '@/lib/content'
import { publication } from '@/lib/discovery'
import '@/components/companies/companies.css'
import '@/components/pictures/pictures.css'

// What a reader saved. The server sends the same page to everyone and never learns what is on it, so it is kept out of
// search, the sitemap and the Markdown copies: to anybody else it is empty.
export const revalidate = 900
export const metadata: Metadata = { title: copy.page.title + ' | ' + publication, robots: { index: false }, alternates: { canonical: null } }

export default async function Page() {
  return <SectionPage title={copy.page.title} subscribeHref="/?subscribe&from=mym&src=saved">
    <Tally />
    <SavedPage brain={await brainOpen() && BRAIN_NAME} site={CONFIG.siteUrl} />
    <noscript><p className="section-dek">{copy.page.dek} {copy.page.scripts}</p></noscript>
  </SectionPage>
}
