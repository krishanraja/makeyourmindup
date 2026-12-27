import React from 'react'
import { SubstackBox } from '@/components/SubstackBox'
import { SITE } from '@/lib/content'

// The Brain Food block on a company page, beside a measured number and on the page of a reader's own answers.
/** `src` names the page for the sign-up count. Only Substack knows who subscribed, so nothing is counted here. */
export function JoinBox(_: { src?: 'company' | 'your-answers' | 'numbers' }) {
  return <section className="co-join">
    <p className="co-offer"><b>{SITE.brainFood.first}</b></p>
    <SubstackBox link="co-go" note="co-note" />
  </section>
}
