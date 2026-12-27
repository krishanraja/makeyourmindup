'use client'

import React, { useEffect, useRef, useState } from 'react'
import { fallbackUrl, landing } from '@/lib/attribution'
import { CONFIG, SITE, subscribeUrl } from '@/lib/content'
import './substack-box.css'

const BOX = SITE.brainFood.box
/** Substack's own form with this page's public campaign tags, and nothing else about the reader. */
export const boxUrl = (page: string) => page.replace(/\/subscribe(?=\?|$)/, '/embed')

/** The way to subscribe. It is a link to Substack's own page, which works with no scripts at all. With `box.on` true in
 *  content/site.json, a press opens Substack's own email box in its place instead, so a reader types their address once, on
 *  this page, and Substack does the signing up. This site never sees the address, and says nothing about whether it worked:
 *  Substack says so itself.
 *
 *  The box is Substack's page in a frame, showing only the row with the email in it and the terms under it. It weighs 1.6
 *  megabytes and brings Google Analytics with it, so nothing of it is fetched until a reader presses Subscribe.
 *  scripts/check-signup-box.mjs measures the live page, so a change at Substack that moves the row is found by a check and
 *  not by a reader. */
export function SubstackBox({ link, note, autoFocus = false }: { link: string; note: string; autoFocus?: boolean }) {
  const [page, setPage] = useState(subscribeUrl()), [open, setOpen] = useState(false)
  const frame = useRef<HTMLIFrameElement>(null)
  // A preview host is never a campaign destination.
  useEffect(() => setPage(fallbackUrl(landing(CONFIG.siteUrl + location.pathname + location.search))), [])
  useEffect(() => { if (open) frame.current?.focus({ preventScroll: true }) }, [open])
  const press = (e: React.MouseEvent) => {
    if (!BOX.on || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault(); setOpen(true)
  }
  return <div className="ss" data-open={open || undefined}>
    {open
      ? <div className="ss-box"><div><span aria-hidden="true">{BOX.wait}</span><iframe ref={frame} src={boxUrl(page)} title={BOX.title} data-first={autoFocus ? '' : undefined} /></div></div>
      : <a className={link} href={page} rel="noreferrer" data-first={autoFocus ? '' : undefined} onClick={press}>Subscribe</a>}
    <p className={note}>{open ? BOX.note : BOX.on ? BOX.before : SITE.brainFood.note} {open && <><a href={page} target="_blank" rel="noreferrer">{BOX.away}</a> </>}<a href="/privacy" target="_blank" rel="noreferrer">Privacy</a></p>
  </div>
}
