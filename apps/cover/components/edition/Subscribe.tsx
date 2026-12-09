'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { SITE, subscribeUrl } from '@/lib/content'
import { withSrc } from '@/lib/utm'
import { Pac } from '../Pac'

/** Any element can open the sheet: dispatch this event (the header's Subscribe button does). */
export const OPEN_SUBSCRIBE = 'mymu:subscribe'
export const openSubscribe = () => window.dispatchEvent(new Event(OPEN_SUBSCRIBE))

type Status = 'idle' | 'sending' | 'done' | 'error'

/** The one-step form: email in, subscribed, without leaving the page. Falls back to Substack's own page if needed.
 *  `url` is the address the sign-up is counted by (its from and src): the page itself unless a surface names its own,
 *  as the first save's ask does with src=save. `src` names the surface on the page's own address, keeping its from, as
 *  the week's question card does with src=q. */
export function SubscribeForm({ autoFocus = false, tone = 'light', url, src }: { autoFocus?: boolean; tone?: 'light' | 'dark'; url?: string; src?: string }) {
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const [status, setStatus] = useState<Status>('idle')
  useEffect(() => {
    if (autoFocus) input.current?.focus()
  }, [autoFocus])
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const email = input.current?.value.trim() || ''
    if (!email) return
    setStatus('sending')
    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email, url: url ?? (src ? withSrc(location.href, src) : location.href), referrer: document.referrer }),
      })
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; fallback?: string; reason?: string }
      if (data.ok) return setStatus('done')
      if (data.reason === 'email') return setStatus('error')
      window.location.href = data.fallback || subscribeUrl(email)
    } catch {
      window.location.href = subscribeUrl(email)
    }
  }
  if (status === 'done')
    return (
      <p className={'bf-done ' + tone} role="status">
        {SITE.brainFood.done}
      </p>
    )
  return (
    <form className={'bf-form ' + tone} onSubmit={submit} noValidate={false}>
      <label className="sr" htmlFor={id}>
        Your email
      </label>
      <input
        ref={input}
        id={id}
        name="email"
        type="email"
        inputMode="email"
        autoComplete="email"
        placeholder="you@work.com"
        required
        aria-invalid={status === 'error' || undefined}
        aria-describedby={id + '-note'}
      />
      <button type="submit" disabled={status === 'sending'}>
        {status === 'sending' ? 'Subscribing' : 'Subscribe'}
      </button>
      <p className="bf-note" id={id + '-note'}>
        {status === 'error' ? 'That email does not look right. Try again?' : SITE.brainFood.note}
      </p>
    </form>
  )
}

/** The one line that points a reader at the paid plans (site.json membersLine): no price, one perk that exists. */
export function MembersLine({ className }: { className?: string }) {
  return (
    <p className={'bf-members' + (className ? ' ' + className : '')}>
      <a href={SITE.membersLine.href}>{SITE.membersLine.text}</a>
    </p>
  )
}

/** The sheet the header button opens, on any screen: a bottom sheet on a phone, a centred card on wider screens. */
export function SubscribeSheet() {
  const [open, setOpen] = useState(false)
  const opener = useRef<Element | null>(null)
  useEffect(() => {
    const show = () => {
      opener.current = document.activeElement
      setOpen(true)
    }
    window.addEventListener(OPEN_SUBSCRIBE, show)
    return () => window.removeEventListener(OPEN_SUBSCRIBE, show)
  }, [])
  useEffect(() => {
    if (!open) return
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', key)
    return () => {
      document.removeEventListener('keydown', key)
      ;(opener.current as HTMLElement | null)?.focus?.()
    }
  }, [open])
  if (!open) return null
  return (
    <div className="bf-layer">
      <div className="bf-scrim" onClick={() => setOpen(false)} aria-hidden="true" />
      <section className="bf-sheet" role="dialog" aria-modal="true" aria-labelledby="bf-h">
        <button className="bf-close" type="button" aria-label="Close" onClick={() => setOpen(false)}>
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.6" fill="none" />
          </svg>
        </button>
        <span className="bf-k"><Pac /> {SITE.brainFood.when}</span>
        <h2 id="bf-h">{SITE.brainFood.name}</h2>
        <p>{SITE.brainFood.sheet}</p>
        <SubscribeForm autoFocus />
        <MembersLine />
      </section>
    </div>
  )
}
