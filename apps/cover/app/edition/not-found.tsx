import { SectionPage } from '@/components/edition/SectionPage'
import { EditionRecovery } from '@/components/edition/MissingEdition'
import { missingPage } from '@/lib/discovery'

export const metadata = missingPage('Edition not found')

export default function NotFound() {
  return <SectionPage title="Edition not found"><EditionRecovery /></SectionPage>
}
