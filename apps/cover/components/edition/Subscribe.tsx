'use client'

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { SITE, CONFIG, subscribeUrl } from '@/lib/content'
import { offer } from '@/lib/brain-food'
import { landing, fallbackUrl } from '@/lib/attribution'
import { Pac } from '../Pac'
import { useUntil } from '../useUntil'
import { useDialog } from '../useDialog'
import { useScrollLock } from '../elastic'

/** The Brain Food sheet: one open state across the inline block, both sheets, dismissal and rotation. */
function useSignup(until: number, inlineOnly: boolean) {
  const sending = useUntil(until)
  const [open, setOpen] = useState(false)
  const [phone, setPhone] = useState(false)
  const [ready, setReady] = useState(false)
  const show = useCallback(() => setOpen(true), [])
  const close = useCallback(() => {
    // A direct signup URL has done its job. Reloading after dismissal should return to the edition, preserving the campaign.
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
  return { open, phone, show, close, ready, sending }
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

/** The way to subscribe: Substack's own page, with this page's public campaign tags. The site's own form told readers
 *  they had joined when Substack had not added them (27 December 2026). It returns only when an address sent from this
 *  site has been seen on Substack's subscriber list. Without scripts the link works, and carries no tags. */
export function SubscribeForm({ autoFocus = false }: { autoFocus?: boolean }) {
  const [href, setHref] = useState(subscribeUrl())
  // A preview host is never a campaign destination.
  useEffect(() => setHref(fallbackUrl(landing(CONFIG.siteUrl + location.pathname + location.search))), [])
  return (
    <div className="bf-form bf-away">
      <a className="bf-go" href={href} rel="noreferrer" data-first={autoFocus ? '' : undefined}>Subscribe</a>
      <div className="bf-consent">
        <p className="bf-note">{SITE.brainFood.note} <a href="/privacy" target="_blank" rel="noreferrer">Privacy</a></p>
      </div>
    </div>
  )
}

/** The Brain Food block on the first screen. Both layouts use it. */
export function FirstScreenForm() {
  return (
    <div className="bf-first">
      <p className="bf-first-l">{SITE.brainFood.first}</p>
      <SubscribeForm />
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
      <SubscribeForm />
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
