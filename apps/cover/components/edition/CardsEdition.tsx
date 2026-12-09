'use client'

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import type { Desk, Item, Piece, Sector, Snapshot } from '@/lib/hub'
import type { Story } from '@/lib/edition'
import { recut, story as toStory, pieceStory, withPiece, type OwnPiece } from '@/lib/edition'
import { storyPath } from '@/lib/desks'
import { ROOM_IMAGE, DEFAULT_IMAGE, roomImage } from '@/lib/room-images'
import { Pac } from '../Pac'
import { Picture } from './Story'
import { SubscribeForm, MembersLine, OPEN_SUBSCRIBE, openSubscribe } from './Subscribe'
import { SaveMark, SavedButton } from './Save'
import { cardEntry } from '@/lib/saves'
import { SITE } from '@/lib/content'
import { MY_DESKS } from '@/lib/my-desks'
import { GlanceButton } from '../Glance'
import { useElastic } from '../elastic'
import { Wordmark } from '../Wordmark'
import { WeekCards } from './WeekCards'
import { Voices } from './Voices'
import './cards.css'

/**
 * The phone edition (approved by Krish, 1 Dec 2026: "go, build it"): one sheet over a fixed bar, today's three as
 * picture cards, every other story as a row with its thumbnail, a card per story that slides up over the page, the
 * industries in a menu with their pictures, and Brain Food one tap away. Desktop keeps the calm layout in Edition.tsx.
 */

const LENS = { idea: 'An idea', angle: 'Another angle', question: 'A question' } as const
const LENS_KEYS = ['idea', 'angle', 'question'] as const

const day = (d: string, long = false) =>
  new Date(d.length === 7 ? d + '-01' : d)
    .toLocaleDateString('en-GB', long ? { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' } : { day: 'numeric', month: 'short', timeZone: 'UTC' })
    .replace(',', '')
const THIS_WEEK = 'This week'

const pictureOf = (s: Story) => s.art?.url || s.portrait?.url || roomImage(s.item.subsector)

function Dots({ item }: { item: Item }) {
  const on = item.lenses || []
  if (!on.length) return null
  return (
    <span className="k-dots" role="img" aria-label={`Offers ${on.length} of 3: an idea, another angle, a question`}>
      {LENS_KEYS.map((k) => (
        <b key={k} className={on.includes(k) ? 'on' : ''} />
      ))}
    </span>
  )
}

/** A square picture. It always shows one: the given image, else the fallback, and the fallback again if it fails. */
function Thumb({ src, fallback = DEFAULT_IMAGE, size = 64 }: { src: string | null; fallback?: string; label?: string; size?: number }) {
  return (
    <span className="k-thumb" style={{ width: size, height: size }}>
      <Picture src={src || fallback} fallback={fallback} />
    </span>
  )
}

type Open = { kind: 'story'; group: 'three' | 'rest'; i: number } | { kind: 'menu' } | { kind: 'bf' } | null

export function CardsEdition({
  snapshot,
  isFixture,
  pieces,
  desk,
  select,
  picks = [desk],
  multi = false,
  tools = null,
  own = null,
}: {
  snapshot: Snapshot
  isFixture: boolean
  pieces: Piece[]
  desk: Desk
  select: (d: Desk) => void
  /** The desks the reader holds, in the order chosen ("all" when none). One unless My desks is on (lib/my-desks.ts). */
  picks?: Desk[]
  /** My desks is on: the chips hold up to three desks, and a press adds or removes one. */
  multi?: boolean
  /** Listen and Ask about this week (components/edition/MyDesks.tsx), drawn under today's three while My desks is on. */
  tools?: ReactNode
  own?: { piece: OwnPiece; at: number } | null
}) {
  const [open, setOpen] = useState<Open>(null)
  const [collapsed, setCollapsed] = useState(false)
  const sheet = useRef<HTMLDivElement>(null)
  const mark = useRef<HTMLDivElement>(null)

  const cut = recut(snapshot, picks, isFixture)
  const on = (k: string) => picks.includes(k as Desk)
  const labels = Object.fromEntries(snapshot.subsectors.map((r) => [r.key, r.label]))
  const three = withPiece([cut.lead, ...cut.things], own ? { story: pieceStory(own.piece, labels), at: own.at } : null)
  const shown = new Set(three.map((s) => s.item.id))
  const rest = cut.scoped.filter((n) => !shown.has(n.id)).map((n) => toStory(n, isFixture))
  const href = (n: Item) => (isFixture ? n.url : storyPath(snapshot.edition_date, n.id))
  const roomLabel = (k: string) => snapshot.subsectors.find((r) => r.key === k)?.label || ''

  useEffect(() => {
    const on = () => setCollapsed(window.scrollY > 60)
    on()
    addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [])

  const close = useCallback(() => setOpen(null), [])
  // Lock the page under an open card without moving it: pin the body where it is, put it back exactly on close.
  const isOpen = open !== null
  useEffect(() => {
    if (!isOpen) return
    const y = window.scrollY,
      b = document.body.style
    const was = { position: b.position, top: b.top, left: b.left, right: b.right, width: b.width }
    Object.assign(b, { position: 'fixed', top: -y + 'px', left: '0', right: '0', width: '100%' })
    const key = (e: KeyboardEvent) => e.key === 'Escape' && close()
    document.addEventListener('keydown', key)
    return () => {
      Object.assign(b, was)
      // Instantly: the site scrolls smoothly, and a smooth return ran the page from the top back down to where it was
      // every time a card closed (3 Dec 2026: "sweeping down a card makes the page scroll randomly").
      window.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior })
      document.removeEventListener('keydown', key)
    }
  }, [isOpen, close])

  // makeyourmindup.ai/?subscribe opens Brain Food straight away (other pages link here). This panel is the phone's
  // only: on a wider screen it is hidden, so opening it there pinned the page under an invisible card and showed no
  // form. A wider screen opens the Subscribe sheet instead, once that sheet is listening (after this paint).
  useEffect(() => {
    const phone = () => matchMedia('(max-width: 760px)').matches
    if (new URLSearchParams(location.search).has('subscribe')) {
      if (phone()) setOpen({ kind: 'bf' })
      else requestAnimationFrame(() => openSubscribe())
    }
    // At a glance asks for Brain Food the same way on every screen; on a phone this panel answers it.
    const bf = () => phone() && setOpen({ kind: 'bf' })
    addEventListener(OPEN_SUBSCRIBE, bf)
    return () => removeEventListener(OPEN_SUBSCRIBE, bf)
  }, [])

  // Pull the sheet down at the top of the page and the mark splits open behind it.
  useEffect(() => {
    const el = sheet.current,
      m = mark.current
    if (!el || !m) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    let y0: number | null = null
    const pull = (d: number) => {
      const y = Math.max(0, d) * 0.45
      el.style.transform = y ? `translateY(${y}px)` : ''
      m.style.setProperty('--open', String(Math.min(1, y / 90)))
      m.dataset.ready = y >= 90 ? '1' : ''
    }
    const start = (e: TouchEvent) => {
      if (window.scrollY > 0 || reduced || (e.target as Element).closest('.k-chips')) return
      y0 = e.touches[0].clientY
      el.classList.remove('spring')
    }
    const move = (e: TouchEvent) => {
      if (y0 === null) return
      const d = e.touches[0].clientY - y0
      if (window.scrollY > 0 || d <= 0) return pull(0)
      e.preventDefault()
      pull(d)
    }
    const end = () => {
      if (y0 === null) return
      y0 = null
      el.classList.add('spring')
      if (m.dataset.ready) {
        m.dataset.loading = '1'
        el.style.transform = 'translateY(70px)'
        location.reload()
        return
      }
      pull(0)
    }
    el.addEventListener('touchstart', start, { passive: true })
    el.addEventListener('touchmove', move, { passive: false })
    el.addEventListener('touchend', end)
    el.addEventListener('touchcancel', end)
    return () => {
      el.removeEventListener('touchstart', start)
      el.removeEventListener('touchmove', move)
      el.removeEventListener('touchend', end)
      el.removeEventListener('touchcancel', end)
    }
  }, [])

  const list = open?.kind === 'story' ? (open.group === 'three' ? three : rest) : []
  const current = open?.kind === 'story' ? list[open.i] ?? null : null
  const inThree = open?.kind === 'story' && open.group === 'three'
  const body = useRef<HTMLDivElement>(null)
  useEffect(() => {
    body.current?.scrollTo({ top: 0 })
  }, [current])

  // Every card stretches and springs, follows the thumb from anywhere on it, and a story swipes to the next one.
  const storyCard = useRef<HTMLElement>(null),
    menuCard = useRef<HTMLElement>(null),
    bfPanel = useRef<HTMLElement>(null)
  const canSwipe = (dir: 1 | -1) => open?.kind === 'story' && open.i + dir >= 0 && open.i + dir < list.length
  useElastic(storyCard, {
    edge: 'bottom', open: open?.kind === 'story', onDismiss: close, scroller: () => body.current,
    canSwipe, onSwipe: (dir) => { if (!canSwipe(dir) || open?.kind !== 'story') return false; setOpen({ ...open, i: open.i + dir }); return true },
  })
  useElastic(menuCard, { edge: 'bottom', open: open?.kind === 'menu', onDismiss: close, scroller: () => menuCard.current?.querySelector('.k-card-body') || null })
  useElastic(bfPanel, { edge: 'top', open: open?.kind === 'bf', onDismiss: close, scroller: () => bfPanel.current })

  return (
    <div className={'k-root' + (collapsed ? ' collapsed' : '')}>
      <header className="k-bar">
        <button className="k-round" type="button" aria-label="Industries and pages" onClick={() => setOpen({ kind: 'menu' })}>
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M4 7h12M4 13h8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </button>
        <a className="k-lock" href="/" aria-label="makeyourmindup home">
          <Wordmark width={163} height={18} />
        </a>
        <GlanceButton className="k-glance" />
      </header>

      <div className="k-band">
        <div className="k-mark" ref={mark} aria-hidden="true">
          <i className="k-spin" />
          <span className="k-pull">Pull to refresh</span>
          <span className="k-release">Release to refresh</span>
          <span className="k-loading">Refreshing</span>
        </div>
      </div>

      <main className="k-sheet" ref={sheet} id="today-cards">
        <section className="k-intro" aria-labelledby="k-day">
          <p className="k-intro-k">Today's edition</p>
          <h1 className="k-intro-d" id="k-day">{day(snapshot.edition_date, true)}</h1>
          <p className="k-intro-m">Creativity, AI and money, simplified.</p>
          <h2 className="k-intro-l">{multi ? MY_DESKS.pick : 'Choose your industry'}</h2>
          <div className="k-chips" role="group" aria-label={multi ? MY_DESKS.pick : 'Choose your industry'}>
          {[{ key: 'all', label: 'All industries' }, ...snapshot.subsectors].map((r) => (
            <button key={r.key} type="button" className={'k-chip' + (on(r.key) ? '' : ' off')} aria-pressed={on(r.key)} onClick={() => select(r.key as Desk)}>
              <i />
              {r.label}
            </button>
          ))}
          </div>
        </section>

        <h2 className="k-label k-sec">Today&apos;s three stories</h2>
        {three.map((s, i) => (
          <button key={s.item.id} type="button" className="k-tcard" onClick={() => setOpen({ kind: 'story', group: 'three', i })}>
            <span className={'k-pic' + (s.own?.cover ? ' is-cover' : '')}>
              <Picture src={pictureOf(s)} fallback={roomImage(s.item.subsector)} priority={i === 0} />
              {!s.own?.cover && (
                <span className="k-n">
                  {i + 1} · {s.own?.label ?? roomLabel(s.item.subsector)}
                </span>
              )}
            </span>
            <span className="k-tx">
              <span className="k-t">
                {s.own?.cover && (
                  <span className="k-n k-n-in">
                    {i + 1} · {s.own.label}
                  </span>
                )}
                <span className="k-h">{s.item.headline}</span>
                {(s.item.question || s.why) && <span className="k-p">{s.item.question || s.why}</span>}
              </span>
              <Dots item={s.item} />
            </span>
          </button>
        ))}

        {tools}
        <WeekCards snapshot={snapshot} desk={desk} variant="phone" saves={!isFixture} />

        {rest.length > 0 && (
          <>
            <h2 className="k-label k-sec">More stories</h2>
            {rest.map((s, i) => (
              <button key={s.item.id} type="button" className="k-row" onClick={() => setOpen({ kind: 'story', group: 'rest', i })}>
                <Thumb src={pictureOf(s)} fallback={roomImage(s.item.subsector)} />
                <span className="k-t">
                  <span className="k-h">{s.item.headline}</span>
                  <span className="k-p">
                    {roomLabel(s.item.subsector)} · {s.item.source} · {day(s.item.date)}
                  </span>
                </span>
              </button>
            ))}
          </>
        )}

        {pieces.length > 1 && (
          <>
            <h2 className="k-label k-sec">More pieces</h2>
            {pieces.filter((p) => p.link !== own?.piece.link).slice(0, 3).map((p) => (
              <a key={p.link} className="k-row" href={p.link}>
                <Thumb src={p.image || null} />
                <span className="k-t">
                  <span className="k-h">{p.title}</span>
                  <span className="k-p">
                    {day(p.date)}
                  </span>
                </span>
              </a>
            ))}
          </>
        )}

        <nav className="k-foot" aria-label="Publication">
          <a href="/editions">Archive</a>
          <a href="/why">Why us</a>
          <a href="/members">Members</a>
          <a href="/terms">Terms</a>
          <a href="/privacy">Privacy</a>
        </nav>
        <p className="k-note">Summaries are written by machine and checked against the linked sources. Some images are illustrations.</p>
      </main>

      <div className="k-fade" aria-hidden="true" />
      <div className="k-fabs">
        <SavedButton className="k-fab k-saved" />
        <button className="k-fab" type="button" onClick={() => setOpen({ kind: 'bf' })}>
          <Pac />
          {SITE.brainFood.short}
        </button>
      </div>

      <div className={'k-scrim' + (open ? ' on' : '')} onClick={close} aria-hidden="true" />

      <section ref={storyCard} className={'k-card' + (open?.kind === 'story' ? ' on' : '')} role="dialog" aria-modal="true" aria-label="Story" aria-hidden={open?.kind !== 'story'}>
        <Grab onClose={close} />
        {current && (
          <>
            <div className="k-card-body" ref={body}>
              {pictureOf(current) && (
                <span className={'k-card-pic' + (current.own?.cover ? ' is-cover' : '')}>
                  <Picture src={pictureOf(current)} fallback={roomImage(current.item.subsector)} large priority />
                </span>
              )}
              <div className="k-kick">
                <span>
                  {inThree ? `${open!.kind === 'story' ? open!.i + 1 : 1} of 3 · ` : ''}
                  {current.own?.label ?? roomLabel(current.item.subsector)}
                </span>
                {current.art && current.art.kind === 'generated' && !current.own?.cover && <span>Illustration</span>}
              </div>
              <h2 className="k-card-h">
                <a href={current.own ? current.own.link : href(current.item)}>{current.item.headline}</a>
              </h2>
              <p className="k-dek">{current.item.dek}</p>
              {current.why && (
                <p className="k-why">
                  <b>Why it matters.</b> {current.why}
                </p>
              )}
              {current.item.question && (
                <div className="k-sit">
                  <span>A question to think about</span>
                  <p>{current.item.question}</p>
                  {current.item.lenses && (
                    <ul aria-label="Why we picked it">
                      {current.item.lenses.map((l) => (
                        <li key={l}>{LENS[l]}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
              <p className="k-src">
                <a href={current.item.url} target={current.own ? undefined : '_blank'} rel="noopener">
                  {current.own ? 'Read the piece on Substack' : current.item.source} ↗
                </a>{' '}
                · {day(current.item.date)}
              </p>
              {current.item.voices && <Voices voices={current.item.voices} className="k-vx" />}
            </div>
            <div className="k-card-foot">
              <button type="button" className="ghost" onClick={close}>
                Close
              </button>
              {/* In the foot, under the thumb, so a story is saved without scrolling to the end of its card. */}
              {!isFixture && <SaveMark entry={cardEntry(current, snapshot.edition_date)} surface="phone-card" />}
              {inThree ? (
                <button
                  type="button"
                  className="go"
                  onClick={() => {
                    if (open?.kind !== 'story') return
                    if (open.i < list.length - 1) setOpen({ ...open, i: open.i + 1 })
                    else setOpen({ kind: 'bf' })
                  }}
                >
                  {open?.kind === 'story' && open.i < list.length - 1 ? 'Next story' : 'Brain Food'}
                </button>
              ) : (
                <a className="go" href={current.item.url} target={current.own ? undefined : '_blank'} rel="noopener">
                  {current.own ? 'Open piece' : 'Read source'}
                </a>
              )}
            </div>
          </>
        )}
      </section>

      <section ref={bfPanel} className={'k-top' + (open?.kind === 'bf' ? ' on' : '')} role="dialog" aria-modal="true" aria-labelledby="k-bf-h" aria-hidden={open?.kind !== 'bf'}>
        <div className="k-top-bar">
          <span className="k-top-k"><Pac className="pac-sm" /> {SITE.brainFood.when}</span>
          <button type="button" className="k-x" aria-label="Close" onClick={close}>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        <h2 id="k-bf-h" className="k-bf-h">{SITE.brainFood.name}</h2>
        <p className="k-bf-p">{SITE.brainFood.sheet}</p>
        {open?.kind === 'bf' && <SubscribeForm tone="dark" />}
        <MembersLine className="k-bf-p" />
        <div className="k-bf-week" aria-label={THIS_WEEK + ' in ' + SITE.brainFood.name}>
          {three.map((s) => (
            <span key={s.item.id} className="k-bf-q">
              <Thumb src={pictureOf(s)} fallback={roomImage(s.item.subsector)} size={48} />
              <span>{s.item.question || s.item.headline}</span>
            </span>
          ))}
        </div>
        <div className="g-grab" aria-hidden="true"><i /></div>
      </section>

      <section ref={menuCard} className={'k-card k-menu' + (open?.kind === 'menu' ? ' on' : '')} role="dialog" aria-modal="true" aria-label="Industries and pages" aria-hidden={open?.kind !== 'menu'}>
        <Grab onClose={close} />
        <div className="k-card-body">
          <h2 className="k-label">{multi ? MY_DESKS.pick : 'Choose your industry'}</h2>
          {[{ key: 'all', label: 'All industries' }, ...snapshot.subsectors].map((r) => {
            const n = r.key === 'all' ? snapshot.items.length : snapshot.items.filter((s) => s.subsector === r.key).length
            return (
              <button
                key={r.key}
                type="button"
                className={'k-mrow' + (on(r.key) ? ' on' : '')}
                aria-pressed={multi ? on(r.key) : undefined}
                onClick={() => {
                  select(r.key as Desk)
                  // With My desks on, the menu stays open so a reader can hold several; All industries still closes it.
                  if (multi && r.key !== 'all') return
                  close()
                  window.scrollTo({ top: 0 })
                }}
              >
                {r.key === 'all' ? (
                  <span className="k-thumb k-mosaic" style={{ width: 52, height: 52 }}>
                    {Object.values(ROOM_IMAGE).map((src) => (
                      <Picture key={src} src={src} />
                    ))}
                  </span>
                ) : (
                  <Thumb src={ROOM_IMAGE[r.key as Sector]} size={52} />
                )}
                <span className="k-nm">{r.label}</span>
                <small>{on(r.key) ? 'Reading' : n + ' today'}</small>
              </button>
            )
          })}
          <h2 className="k-label">More</h2>
          {[
            { href: '/why', label: 'Why us', note: 'Who it\'s for and why', d: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0 -18M12 8v5M12 16v.5' },
            { href: '/editions', label: 'The archive', note: 'Every edition', d: 'M4 7h16v12H4zM3 4h18v3H3zM9 11h6' },
            { href: '/members', label: 'Members', note: 'Needs a member code', d: 'M12 12h9M18 12v3M21 12v2M4 12a4 4 0 1 0 8 0a4 4 0 1 0 -8 0' },
          ].map((m) => (
            <a key={m.href} className="k-mrow" href={m.href}>
              <span className="k-thumb k-type k-icon" style={{ width: 52, height: 52 }} aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <path d={m.d} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <span className="k-nm">{m.label}</span>
              <small>{m.note}</small>
            </a>
          ))}
        </div>
      </section>
    </div>
  )
}

/** The handle on every card: a visible cue that the whole card drags (useElastic does the work). */
function Grab({ onClose }: { onClose: () => void }) {
  return (
    <button type="button" className="k-grab" aria-label="Close" onClick={onClose}>
      <i />
    </button>
  )
}
