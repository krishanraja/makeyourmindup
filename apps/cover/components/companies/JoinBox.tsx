'use client'

import React, { useEffect, useId, useLayoutEffect, useRef, useState, type FormEvent } from 'react'
import { fallbackUrl, landing } from '@/lib/attribution'
import { doneLine } from '@/lib/brain-food'
import { CONFIG, SITE } from '@/lib/content'

// The Brain Food box on a company page: one field and one press, in the page. It is counted as src=company, or as
// src=your-answers on the page of a reader's own answers, unless the
// reader arrived on a tagged link, whose own from and src are kept. Without scripts the browser sends the same form to
// the plain sign-up page, so it works before the page wakes up. The words are the ones the front page already uses.
type Status = 'idle' | 'sending' | 'done' | 'email' | 'unsure'

/** This page as the sign-up is told it: the arrival's own tags kept, and this page's name only when it came with none. */
const page = (src: string) => {
  const query = new URLSearchParams(location.search)
  if (!query.has('from') && !query.has('src')) { query.set('from', 'mym'); query.set('src', src) }
  return landing(CONFIG.siteUrl + '/?' + query)
}

export function JoinBox({ src = 'company' }: { src?: 'company' | 'your-answers' }) {
  const id = useId()
  const busy = useRef(false)
  const [status, setStatus] = useState<Status>('idle')
  const [sending, setSending] = useState(false)
  const result = useRef<HTMLParagraphElement>(null), field = useRef<HTMLInputElement>(null)
  // A second press can arrive after the answer and before the page redraws. Unlock only once a result the reader can
  // act on is on the screen; an accepted request is never sent twice.
  useLayoutEffect(() => { if (status === 'email' || status === 'unsure') busy.current = false }, [status])
  // The field and button go, or stop answering, when the result arrives. Keep the reader's place by moving to it.
  useEffect(() => {
    if (status === 'email') field.current?.focus({ preventScroll: true })
    if (status === 'done' || status === 'unsure') result.current?.focus({ preventScroll: true })
  }, [status])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const email = String(new FormData(event.currentTarget).get('email') || '').trim()
    if (busy.current || !email) return
    busy.current = true
    setStatus('sending')
    const stop = new AbortController()
    const timer = setTimeout(() => stop.abort(), 12_000)
    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, url: page(src).href }),
        signal: stop.signal, referrerPolicy: 'no-referrer', redirect: 'error',
      })
      const data = await res.json().catch(() => null)
      if (res.ok && data?.ok === true) { setSending(data.sending === true); setStatus('done') }
      else setStatus(res.status === 400 && data?.reason === 'email' ? 'email' : 'unsure')
    } catch { setStatus('unsure') }
    finally { clearTimeout(timer) }
  }

  if (status === 'done') return <section className="co-join" role="status"><p className="co-offer" tabIndex={-1} ref={result}><b>{SITE.brainFood.doneHead}</b> {doneLine(sending)}</p></section>
  const issue = status === 'email' ? 'Substack couldn’t accept that address. Check it and try again.'
    : status === 'unsure' ? 'We couldn’t confirm your request. Check your inbox before trying again.' : ''
  return <section className="co-join">
    <p className="co-offer"><b>{SITE.brainFood.first}</b></p>
    <form method="post" action="/subscribe" onSubmit={submit} aria-busy={status === 'sending'}>
      <input type="hidden" name="url" value={CONFIG.siteUrl + '/?from=mym&src=' + src} />
      <label className="sr" htmlFor={id}>Your email</label>
      <input ref={field} id={id} name="email" type="email" inputMode="email" autoComplete="email" placeholder="you@work.com" required maxLength={254}
        readOnly={status === 'sending'} aria-invalid={status === 'email' || undefined} aria-describedby={id + '-note' + (issue ? ' ' + id + '-error' : '')} />
      <button type="submit" aria-disabled={status === 'sending' || undefined}>{status === 'sending' ? 'Subscribing…' : 'Subscribe'}</button>
    </form>
    {issue && <p className="co-issue" id={id + '-error'} role="alert" tabIndex={-1} ref={result}>{issue} <a href={fallbackUrl(page(src))} target="_blank" rel="noreferrer">Open Substack</a></p>}
    <p className="co-note" id={id + '-note'}>{SITE.brainFood.note} <a href="/privacy">Privacy</a></p>
  </section>
}
