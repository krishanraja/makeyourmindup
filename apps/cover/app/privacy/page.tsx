import type { Metadata } from 'next'
import { LegalPage } from '@/components/LegalPage'
import { SITE } from '@/lib/content'
import { handoffPrivacy } from '@/lib/handoff'
import { pageMeta, breadcrumbs } from '@/lib/discovery'
import { StructuredData } from '@/components/StructuredData'

const t = SITE.legal.privacy
// While the Saved sheet's hand-off is on (lib/handoff.ts), the Saves section says what its link carries.
const extra = handoffPrivacy()
const sections = extra ? t.sections.map((s) => (s.heading === 'Saves' ? { ...s, body: [...s.body, extra] } : s)) : t.sections

export const metadata: Metadata = pageMeta('/privacy', t.title + ' | ' + SITE.footer.copyright, t.description)

export default function Privacy() {
  return <><StructuredData nodes={[breadcrumbs({ name: t.title, path: '/privacy' })]} /><LegalPage title={t.title} lead={[SITE.legal.operator, t.responsible]} sections={sections} /></>
}
