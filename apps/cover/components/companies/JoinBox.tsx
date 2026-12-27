'use client'

import React, { useEffect, useState } from 'react'
import { fallbackUrl, landing } from '@/lib/attribution'
import { CONFIG, SITE, subscribeUrl } from '@/lib/content'

// The Brain Food block on a company page, beside a measured number and on the page of a reader's own answers. It sends the reader to Substack's
// own page, like every other way to subscribe on this site: see SubscribeForm in components/edition/Subscribe.tsx.
/** `src` names the page for the sign-up count. Nothing is counted while readers subscribe on Substack, so it waits unused. */
export function JoinBox(_: { src?: 'company' | 'your-answers' | 'numbers' }) {
  const [href, setHref] = useState(subscribeUrl())
  useEffect(() => setHref(fallbackUrl(landing(CONFIG.siteUrl + '/' + location.search))), [])
  return <section className="co-join">
    <p className="co-offer"><b>{SITE.brainFood.first}</b></p>
    <a className="co-go" href={href} rel="noreferrer">Subscribe</a>
    <p className="co-note">{SITE.brainFood.note} <a href="/privacy">Privacy</a></p>
  </section>
}
