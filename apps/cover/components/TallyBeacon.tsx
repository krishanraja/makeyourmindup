'use client'

import { useEffect } from 'react'

/** The token the page's server render embedded (components/Tally.tsx). Null where the counter is off. */
let pageToken: string | null = null

/** Post one count to /api/tally. The server checks the event, the token, from and src; counts only, no id. from is
 *  always the door the reader came in by (the page's ?from=); src is the page's ?src=, unless the count names the
 *  surface itself, as a save does (the card, the row, the Brain Food link). */
export function sendTally(event: 'visit' | 'save' | 'q_open' | 'desk_set' | 'ask_answered', token: string, src?: string) {
  if (typeof navigator === 'undefined' || navigator.webdriver) return
  const q = new URLSearchParams(location.search)
  fetch('/api/tally', {
    method: 'POST',
    keepalive: true,
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ event, from: q.get('from'), src: src ?? q.get('src'), token }),
  }).catch(() => {})
}

/** One save, counted by the surface it was pressed on. Nothing at all where the counter is off. */
export function countSave(src: string) {
  if (pageToken) sendTally('save', pageToken, src)
}

/** One My desks count (lib/my-desks.ts): desk_set with how many desks, ask_answered with whether an answer was found.
 *  Never a desk name or a question. Nothing at all where the counter is off. */
export function countEvent(event: 'desk_set' | 'ask_answered', src: string) {
  if (pageToken) sendTally(event, pageToken, src)
}

/** One arrival per page load: a visit, or q_open on the week's question card, which names its own surface (src=q).
 *  Draws nothing. */
export function TallyBeacon({ token, event = 'visit', src }: { token: string; event?: 'visit' | 'q_open'; src?: string }) {
  useEffect(() => {
    pageToken = token
    sendTally(event, token, src)
  }, [token, event, src])
  return null
}
