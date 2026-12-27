import type { ReactNode } from 'react'
import { asksOf } from '@/lib/company-pages'
import { dayOf, tallySecret, tallyToken } from '@/lib/tally'
import { OwnAnswers } from './OwnAnswer'

/** Lets readers answer the questions of these stories, and only while Brain Food is being sent. `until` is the page's own
 *  reading of that (lib/sending.ts sendingUntil): at zero, late or unknown, the page is drawn exactly as it was, and
 *  nothing more is read. */
export async function WithAnswers({ until, ids, children }: { until: number; ids: string[]; children: ReactNode }) {
  if (!until) return children
  const secret = tallySecret()
  return <OwnAnswers until={until} asks={await asksOf(ids)} token={secret ? tallyToken(secret, dayOf(new Date())) : ''}>{children}</OwnAnswers>
}
