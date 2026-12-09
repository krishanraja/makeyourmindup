import type { Metadata } from 'next'
import { LegalPage } from '@/components/LegalPage'
import { SITE } from '@/lib/content'
import { handoffPrivacy } from '@/lib/handoff'
import { myDesksPrivacy } from '@/lib/my-desks'
import { pageMeta, breadcrumbs } from '@/lib/discovery'
import { StructuredData } from '@/components/StructuredData'

const t = SITE.legal.privacy
// While the Saved sheet's hand-off is on (lib/handoff.ts), the Saves section says what its link carries.
const extra = handoffPrivacy()
// While My desks is on (lib/my-desks.ts), What this site collects says what it counts too.
const desksLine = myDesksPrivacy()
const sections = t.sections.map((s) =>
  s.heading === 'Saves' && extra ? { ...s, body: [...s.body, extra] }
  : s.heading === 'What this site collects' && desksLine ? { ...s, body: [s.body[0], desksLine, ...s.body.slice(1)] }
  : s)

export const metadata: Metadata = pageMeta('/privacy', t.title + ' | ' + SITE.footer.copyright, t.description)

export default function Privacy() {
  return <><StructuredData nodes={[breadcrumbs({ name: t.title, path: '/privacy' })]} /><LegalPage title={t.title} lead={[SITE.legal.operator, t.responsible]} sections={sections} /></>
}
