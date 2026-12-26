'use client'

import { createContext, useCallback, useContext, useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { SITE, CONFIG, subscribeUrl } from '@/lib/content'
import { doneLine, offer } from '@/lib/brain-food'
import { landing, fallbackUrl, type Surface } from '@/lib/attribution'
import { Pac } from '../Pac'
import { useUntil } from '../useUntil'
import { useDialog } from '../useDialog'
import { useScrollLock } from '../elastic'

type Status = 'idle' | 'sending' | 'done' | 'error' | 'unconfirmed'

/** One attempt across the inline form, both sheets, dismissal and rotation.
 * The draft lives only in this page's memory. Never persist it or put it in a URL. */
function useSignup(initial: number, inlineOnly: boolean) {
  const [until, setUntil] = useState(initial)
  const sending = useUntil(until)
  const [status, setStatus] = useState<Status>('idle')
  const [email, setEmail] = useState('')
  const [open, setOpen] = useState(false)
  const [sheetDraft, setSheetDraft] = useState(false)
  // The form the reader last used. Only that one speaks the result aloud.
  const [used, setUsed] = useState<Surface | null>(null)
  const [phone, setPhone] = useState(false)
  const [ready, setReady] = useState(false)
  const locked = useRef(false)
  // A second Enter can arrive after the response but before React updates
  // the form. Unlock only when a retryable outcome has actually rendered.
  useLayoutEffect(() => {
    if (status === 'error' || status === 'unconfirmed') locked.current = false
  }, [status])
  const show = useCallback(() => {
    setSheetDraft(true)
    setOpen(true)
  }, [])
  const close = useCallback(() => {
    // A direct signup URL has done its job. Reloading after dismissal or a
    // response should return to the edition, preserving the campaign.
    const url = new URL(location.href)
    if (url.searchParams.has('subscribe') || url.hash === '#subscribe-cards') {
      url.searchParams.delete('subscribe')
      if (url.hash === '#subscribe-cards') url.hash = ''
      history.replaceState(history.state, '', url.pathname + url.search + url.hash)
    }
    setOpen(false)
  }, [])
  useEffect(() => {
    const mq = matchMedia('(max-width: 760px)')
    const resize = () => setPhone(mq.matches)
    resize()
    setReady(true)
    if (!inlineOnly && (new URLSearchParams(location.search).has('subscribe') || location.hash === '#subscribe-cards')) show()
    mq.addEventListener('change', resize)
    return () => mq.removeEventListener('change', resize)
  }, [show, inlineOnly])
  // Keep only the public campaign on this page. A preview host is never a campaign destination.
  const page = () => landing(CONFIG.siteUrl + location.pathname + location.search)
  function edit(value: string, surface: Surface) {
    if (locked.current) return
    setUsed(surface)
    setSheetDraft(open && !!value)
    setEmail(value)
    setStatus('idle')
  }
  async function submit(event: React.FormEvent<HTMLFormElement>, surface: Surface) {
    event.preventDefault()
    if (!ready || locked.current || status === 'done') return
    const address = String(new FormData(event.currentTarget).get('email') || '').trim()
    if (!address) return
    locked.current = true
    setUsed(surface)
    setSheetDraft(open)
    setEmail(address)
    setStatus('sending')
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 12_000)
    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email: address, url: page().href, surface }),
        signal: controller.signal, referrerPolicy: 'no-referrer', redirect: 'error',
      })
      const data = await res.json().catch(() => null)
      if (res.ok && data?.ok === true) {
        const updated = Number(res.headers.get('x-brain-food-until'))
        setUntil(data.sending === true ? updated || until : 0)
        setEmail('')
        setStatus('done')
      } else {
        setStatus(res.status === 400 && data?.reason === 'email' ? 'error' : 'unconfirmed')
      }
    } catch {
      setStatus('unconfirmed')
    } finally {
      clearTimeout(timer)
    }
  }
  return { open, phone, show, close, ready, sending, status, email, sheetDraft, used, edit, submit, fallback: () => fallbackUrl(page()) }
}

const Subscription = createContext<ReturnType<typeof useSignup> | null>(null)

export function SubscriptionProvider({ sendingUntil, children, inlineOnly = false }: { sendingUntil: number; children: ReactNode; inlineOnly?: boolean }) {
  const value = useSignup(sendingUntil, inlineOnly)
  return <Subscription.Provider value={value}>{children}</Subscription.Provider>
}

export function useSubscription() {
  const subscription = useContext(Subscription)
  if (!subscription) throw new Error('Missing subscription provider')
  return subscription
}

/** A form in the page rather than in a sheet, by the name the counter gives it. */
type InlineForm = 'site-first' | 'site-end'

export function SubscribeForm({ autoFocus = false, inline, tone = 'light' }: { autoFocus?: boolean; inline?: InlineForm; tone?: 'light' | 'dark' }) {
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const done = useRef<HTMLDivElement>(null)
  const problem = useRef<HTMLParagraphElement>(null)
  const initiated = useRef(false)
  const clearing = useRef(false)
  const { sending, status, email, sheetDraft, used, ready, edit, submit, fallback, open, close, show } = useSubscription()
  const surface: Surface = inline ?? 'site-sheet'
  const first = inline === 'site-first'
  // Two forms can be on one page. The other shows the same state without a second announcement.
  const speaks = !inline || used === inline
  const pending = status === 'sending'
  const invalid = status === 'error'
  const unsure = status === 'unconfirmed'
  const issue = invalid ? 'Substack couldn’t accept that address. Check it and try again.' :
    unsure ? 'We couldn’t confirm your request. Check your inbox before trying again.' : ''
  useEffect(() => {
    // Disabled and replaced controls lose focus before the result renders.
    // Only return to an inline form if the reader submitted it and stayed.
    if (inline && open) initiated.current = false
    if (!!inline === open || (inline && !initiated.current)) return
    const target = invalid ? input.current : unsure ? problem.current : status === 'done' ? done.current : null
    if (!target) return
    target.focus({ preventScroll: true })
    const message = problem.current ?? target
    message.scrollIntoView({ block: 'nearest', behavior: 'instant' })
    if (invalid) input.current?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
  }, [status, invalid, unsure, inline, open])
  useLayoutEffect(() => {
    if (clearing.current && !email) {
      clearing.current = false
      input.current?.focus()
    }
  }, [email])
  // The first screen's form is in the first response, so a reader can type before the page wakes up. Keep what they typed.
  useLayoutEffect(() => {
    const typed = first && input.current?.value
    if (typed) edit(typed, surface)
  }, [])
  const clear = () => {
    if (pending) return
    clearing.current = true
    edit('', surface)
  }
  if (!ready && !first) return <a className="bf-provider" href={subscribeUrl()} rel="noreferrer">Subscribe on Substack</a>
  if (status === 'done') return (
    <div className="bf-result">
      <div className={'bf-done ' + tone} role={speaks ? 'status' : undefined} tabIndex={-1} ref={done}>
        <strong>{SITE.brainFood.doneHead}</strong> <span>{doneLine(sending)}</span>
      </div>
      {!inline && <button className="bf-return" type="button" onClick={close}>Keep reading</button>}
    </div>
  )
  // Keep the sheet's address out of the lower form on shared screens.
  // Closing the sheet never cancels or repeats an outstanding request.
  if (inline && sheetDraft && email) return (
    <div className="bf-resume">
      <p role="status">{pending ? 'Your request is in progress.' : issue || 'Your draft is still in this tab.'}</p>
      <button type="button" className="bf-continue" data-return-focus={first ? '.bf-first input, .bf-first .bf-done' : '.c-done input, .c-done .bf-done'}
        onFocus={() => { initiated.current = true }}
        onBlur={event => { if (event.relatedTarget) initiated.current = false }}
        onClick={event => { event.currentTarget.focus({ preventScroll: true }); show() }}>
        {pending ? 'View request' : 'Resume sign-up'}
      </button>
      {!pending && <button type="button" className="bf-clear" onClick={clear}>Clear email</button>}
    </div>
  )
  return (
    <form className={'bf-form ' + tone} method="post" action={first ? '/subscribe' : '/api/subscribe'} aria-busy={pending}
      onSubmit={event => { initiated.current = true; void submit(event, surface) }}
      onBlur={event => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) initiated.current = false
      }}>
      {/* Without scripts the browser sends this form to the plain sign-up page, which expects the page's address. */}
      {first && <input type="hidden" name="url" value={CONFIG.siteUrl} />}
      <label className="sr" htmlFor={id}>Your email</label>
      <input
        ref={input}
        id={id}
        name="email"
        type="email"
        inputMode="email"
        autoComplete="email"
        placeholder="you@work.com"
        required
        maxLength={254}
        value={email}
        onChange={e => edit(e.target.value, surface)}
        readOnly={pending}
        data-first={autoFocus ? '' : undefined}
        aria-invalid={invalid || undefined}
        aria-describedby={id + '-note' + (invalid || unsure ? ' ' + id + '-error' : '')}
      />
      <button type="submit" aria-disabled={pending || undefined}>
        {pending ? 'Subscribing…' : 'Subscribe'}
      </button>
      {(invalid || unsure) && (
        <p ref={problem} tabIndex={-1} className="bf-error" id={id + '-error'} role={speaks ? 'alert' : undefined}>
          {issue} <a href={fallback()} target="_blank" rel="noreferrer">Open Substack</a>
        </p>
      )}
      <div className="bf-consent">
        <p className="bf-note" id={id + '-note'}>
          {SITE.brainFood.note} <a href="/privacy" target="_blank" rel="noreferrer">Privacy</a>
        </p>
        {!first && <button type="button" className="bf-clear" onClick={clear} disabled={!email || pending}>Clear email</button>}
      </div>
    </form>
  )
}

/** The email box on the first screen, from the picture Krish approved on 26 December 2026. Both layouts use it. */
export function FirstScreenForm() {
  const { status } = useSubscription()
  return (
    <div className="bf-first">
      {/* Someone who has just joined does not need the offer again. */}
      {status !== 'done' && <p className="bf-first-l">{SITE.brainFood.first}</p>}
      <SubscribeForm inline="site-first" />
    </div>
  )
}

export function MembersLine({ className }: { className?: string }) {
  return (
    <p className={'bf-members' + (className ? ' ' + className : '')}>
      <a href={SITE.membersLine.href}>{SITE.membersLine.text}</a>
    </p>
  )
}

/** Wider screens use the centred sheet. CardsEdition keeps the phone's swipe gesture. */
export function SubscribeSheet() {
  const { open, phone, sending, close } = useSubscription()
  const panel = useRef<HTMLElement>(null)
  const active = open && !phone
  const copy = offer(sending)
  useDialog(panel, active, close, '.c-sub, .k-fab')
  useScrollLock(active)
  if (!active) return null
  return (
    <div className="bf-layer">
      <div data-scrim className="bf-scrim" onClick={close} aria-hidden="true" />
      <section ref={panel} className="bf-sheet" role="dialog" aria-modal="true" aria-labelledby="bf-h" aria-describedby="bf-about">
        <button className="bf-close" type="button" aria-label="Close" onClick={close}>
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.6" fill="none" />
          </svg>
        </button>
        <span className="bf-k"><Pac /> {copy.when}</span>
        <h2 id="bf-h">{SITE.brainFood.name}</h2>
        <p id="bf-about">{copy.sheet}</p>
        <SubscribeForm autoFocus />
        <MembersLine />
      </section>
    </div>
  )
}

/** An unavailable news feed must not break a direct subscription link. */
export function InlineSubscription({ sendingUntil }: { sendingUntil: number }) {
  return <SubscriptionProvider sendingUntil={sendingUntil} inlineOnly>
    <section className="bf-standalone" id="subscribe">
      <h2>{SITE.brainFood.name}</h2>
      <InlineOffer />
      <SubscribeForm inline="site-end" />
    </section>
  </SubscriptionProvider>
}

function InlineOffer() {
  const { sending } = useSubscription()
  return <p>{offer(sending).sheet}</p>
}

/** Used outside the edition, where there is no subscription sheet. */
export function BrainFoodPromise({ until }: { until: number }) {
  return <>{offer(useUntil(until)).sheet}</>
}
