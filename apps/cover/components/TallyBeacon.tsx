'use client'

import { useEffect } from 'react'
import { campaignSource } from '@/lib/attribution'

/** Post one count to /api/tally. The server checks the event, the token, from and src; counts only, no id. */
export function sendTally(event: 'visit' | 'save', token: string) {
  if (typeof navigator === 'undefined' || navigator.webdriver) return
  const q = new URLSearchParams(location.search)
  fetch('/api/tally', {
    method: 'POST',
    keepalive: true,
    headers: { 'content-type': 'application/json' },
    referrerPolicy: 'no-referrer',
    body: JSON.stringify({ event, ...campaignSource(q), token }),
  }).catch(() => {})
}

/** One visit per page load. Draws nothing. */
export function TallyBeacon({ token }: { token: string }) {
  useEffect(() => sendTally('visit', token), [token])
  return null
}
