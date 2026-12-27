'use client'

import { useEffect } from 'react'
import { campaignSource } from '@/lib/attribution'

/** The page's own token, for a count made later by something the server drew without one. */
let page = ''
/** Post one count to /api/tally. The server checks the event, the token, from and src; counts only, no id. `src` names the
 *  place on the page when the count is of a press there, not of where the reader came from. */
export function sendTally(event: 'visit' | 'save', token: string = page, src?: string) {
  if (typeof navigator === 'undefined' || navigator.webdriver || !token) return
  const q = new URLSearchParams(location.search)
  fetch('/api/tally', {
    method: 'POST',
    keepalive: true,
    headers: { 'content-type': 'application/json' },
    referrerPolicy: 'no-referrer',
    body: JSON.stringify({ event, ...campaignSource(q), ...(src ? { src } : {}), token }),
  }).catch(() => {})
}

/** One visit per page load. Draws nothing. */
export function TallyBeacon({ token }: { token: string }) {
  useEffect(() => { page = token; sendTally('visit', token) }, [token])
  return null
}
