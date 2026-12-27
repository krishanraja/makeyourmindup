'use client'

import { Fragment, useCallback, useEffect, useRef, useState } from 'react'
import type { Desk, Item, Piece, Sector, Snapshot } from '@/lib/hub'
import { storyHeading, type editionView, type Story } from '@/lib/edition'
import { DeskNote, IssueLinks } from './Issue'
import { storyPath } from '@/lib/desks'
import { ROOM_IMAGE, DEFAULT_IMAGE, roomImage } from '@/lib/room-images'
import { Pac } from '../Pac'
import { Credit, dateOf, Picture } from './Story'
import { FirstScreenForm, SubscribeForm, MembersLine, useSubscription } from './Subscribe'
import { SITE } from '@/lib/content'
import { GlanceButton } from '../Glance'
import { offer } from '@/lib/brain-food'
import { useDialog } from '../useDialog'
import { useElastic } from '../elastic'
import { Wordmark } from '../Wordmark'
import { WeekCards } from './WeekCards'
import { BigMoves } from './BigMoves'
import { OwnAnswer } from '@/components/own/OwnAnswer'
import { Save } from '@/components/saves/Save'
import { ofShown } from '@/lib/saves'
import { Voices } from './Voices'
import { Bill, BillTitle } from '../Bill'
import { BILL, billLines } from '@/lib/bill'
import { QUESTION, PICKED, openingLine, pictureOf } from './Opener'
import type { PictureData } from '../pictures/Pictures'
import { NumberSheet } from '../pictures/NumberSheet'
import { PieceSheet } from '../pictures/PieceSheet'
import { Between } from './Between'
import './cards.css'

/**
 * The phone edition in the News Bill look (Ruling, Krish, 2026-12-25: this venture takes the look he approved from
 * pictures). One page of full-width sheets under a butter header: the opening poster with the page's question and
 * today's stories as ruled rows; each of today's stories in full on its own sheet of coral, lilac or mint; the week and
 * big tech moves on cream; every other story as a ruled row that opens a card which slides up over the page; and
 * Brain Food on the closing butter sheet. It replaces the picture cards of 1 Dec 2026, where today's three opened in a
 * card: they are now read on the page itself, as pictured. Desktop has the same sheets in Edition.tsx.
 */

/** The colour of each story's sheet, in turn, as on the desktop. */
const PAPERS = ['coral', 'lilac', 'mint'] as const

const LENS = { idea: 'An idea', angle: 'Another angle', question: 'A question' } as const

const day = (d: string, form: 'long' | 'week' | 'short' = 'short') =>
  new Date(d.length === 7 ? d + '-01' : d)
    .toLocaleDateString('en-GB', {
      ...(form === 'short' ? {} : { weekday: form === 'long' ? 'long' : 'short' }),
      day: 'numeric', month: form === 'long' ? 'long' : 'short', timeZone: 'Europe/London',
    })
    .replace(',', '')

/** A square picture. It always shows one: the given image, else the fallback, and the fallback again if it fails. */
function Thumb({ src, fallback = DEFAULT_IMAGE, size = 64 }: { src: string | null; fallback?: string; label?: string; size?: number }) {
  return (
    <span className="k-thumb" style={{ width: size, height: size }}>
      <Picture src={src || fallback} fallback={fallback} />
    </span>
  )
}

/** What lies over the page: one of the other stories in its card, the menu, or Brain Food. */
type Open = { kind: 'story'; i: number } | { kind: 'menu' } | { kind: 'bf' } | null

export function CardsEdition({
  snapshot,
  isFixture,
  pieces,
  desk,
  select,
  view,
  dated,
  current: isCurrent,
  next,
  pictures,
}: {
  snapshot: Snapshot
  isFixture: boolean
  pieces: Piece[]
  desk: Desk
  select: (d: Desk) => void
  view: ReturnType<typeof editionView>
  dated: boolean
  current: boolean
  next?: string
  pictures: PictureData
}) {
  const subscription = useSubscription()
  const copy = offer(subscription.sending)
  const [card, setOpen] = useState<Open>(null)
  const open: Open = !subscription.phone ? null : subscription.open ? { kind: 'bf' } : card
  const [collapsed, setCollapsed] = useState(false)
  const sheet = useRef<HTMLDivElement>(null)
  const mark = useRef<HTMLDivElement>(null)

  const { cut, three, rest } = view
  const own = three.find(s => s.own)?.own
  const href = (n: Item) => (isFixture || dated || !isCurrent ? n.url : storyPath(snapshot.edition_date, n.id))
  const roomLabel = (k: string) => snapshot.subsectors.find((r) => r.key === k)?.label || ''

  useEffect(() => {
    const on = () => setCollapsed(window.scrollY > 8)
    on()
    addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [])

  // The same dated fragment is sent to both layouts. A story outside today's
  // three lives in a card here, so put focus on the originating row first.
  const fragment = useRef('')
  useEffect(() => {
    if (!subscription.phone && card?.kind === 'story') {
      // On rotation wait for the fixed body to release before locating the
      // same desktop article. The earlier phone offset has no desktop meaning.
      const story = rest[card.i]
      requestAnimationFrame(() => {
        if (!story || matchMedia('(max-width: 760px)').matches) return
        const article = document.getElementById(story.item.id)
        article?.scrollIntoView({ behavior: 'instant', block: 'start' })
        article?.focus({ preventScroll: true })
      })
    }
    if (subscription.open || !subscription.phone) setOpen(null)
  }, [subscription.open, subscription.phone, card, rest])

  // One of today's stories is on the page itself, so its link goes to its sheet. Each address is followed once for a
  // given cut of the edition: closing a panel must not carry the reader back to a story they have read past.
  const went = useRef('')
  useEffect(() => {
    if (!subscription.phone || subscription.open) return
    const read = (event?: Event) => {
      if (fragment.current && fragment.current !== location.hash) {
        fragment.current = ''
        setOpen(null)
      }
      if (!location.hash) return
      let id: string
      try { id = decodeURIComponent(location.hash.slice(1)) } catch { return }
      const lead = three.findIndex(s => s.item.id === id)
      if (lead >= 0) {
        const key = location.hash + ' ' + three.map(s => s.item.id).join(' ')
        if (!event && went.current === key) return
        went.current = key
        const article = sheet.current?.querySelectorAll<HTMLElement>('.k-tcard')[lead]
        article?.scrollIntoView({ block: 'start', behavior: 'instant' })
        article?.focus({ preventScroll: true })
        return
      }
      const i = rest.findIndex(s => s.item.id === id)
      if (i < 0) return
      const row = sheet.current?.querySelectorAll<HTMLAnchorElement>('[data-story].k-row')[i]
      if (!row) return
      fragment.current = location.hash
      row.scrollIntoView({ block: 'center', behavior: 'instant' })
      row.focus({ preventScroll: true })
      setOpen({ kind: 'story', i })
    }
    read()
    addEventListener('hashchange', read)
    return () => removeEventListener('hashchange', read)
  }, [three, rest, subscription.phone, subscription.open])

  const { close: closeSubscription } = subscription
  const close = useCallback(() => {
    if (fragment.current && location.hash === fragment.current) {
      history.replaceState(history.state, '', location.pathname + location.search)
    }
    fragment.current = ''
    setOpen(null)
    closeSubscription()
  }, [closeSubscription])
  // Lock the page under an open card without moving it: pin the body where it is, put it back exactly on close.
  const choseDesk = useRef(false)
  const isOpen = open !== null
  useEffect(() => {
    if (!isOpen) return
    const y = window.scrollY,
      b = document.body.style
    const was = { position: b.position, top: b.top, left: b.left, right: b.right, width: b.width }
    Object.assign(b, { position: 'fixed', top: -y + 'px', left: '0', right: '0', width: '100%' })
    return () => {
      Object.assign(b, was)
      // Instantly: the site scrolls smoothly, and a smooth return ran the page from the top back down to where it was
      // every time a card closed (3 Dec 2026: "sweeping down a card makes the page scroll randomly").
      window.scrollTo({ top: choseDesk.current ? 0 : y, behavior: 'instant' })
      choseDesk.current = false
    }
  }, [isOpen, close])

  // A real source link still works before hydration or if scripts are unavailable.
  function showStory(event: React.MouseEvent<HTMLAnchorElement>, i: number) {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    setOpen({ kind: 'story', i })
  }
  // A row on the opening sheet goes to its story's sheet and leaves the story's own address in the bar, the one the
  // desktop page uses. Without scripts the link's own fragment does the same jump.
  function toStory(event: React.MouseEvent<HTMLAnchorElement>, id: string) {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    const article = document.getElementById('k-' + id)
    if (!article) return
    event.preventDefault()
    history.replaceState(history.state, '', location.pathname + location.search + '#' + encodeURIComponent(id))
    went.current = location.hash + ' ' + three.map(s => s.item.id).join(' ')
    article.scrollIntoView({ block: 'start' })
    article.focus({ preventScroll: true })
  }

  // Pull the sheet down at the top of the page and the mark shows behind it.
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
      if (window.scrollY > 0 || reduced) return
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

  const current = open?.kind === 'story' ? rest[open.i] ?? null : null
  const photo = current?.art?.url ? current.art : current?.portrait
  const body = useRef<HTMLDivElement>(null)
  useEffect(() => {
    body.current?.scrollTo({ top: 0 })
    if (current && fragment.current && location.hash === fragment.current) {
      const hash = '#' + encodeURIComponent(current.item.id)
      if (hash === fragment.current) return
      fragment.current = hash
      history.replaceState(history.state, '', location.pathname + location.search + hash)
    }
  }, [current])

  // Every card stretches and springs, follows the thumb from anywhere on it, and a story swipes to the next one.
  const storyCard = useRef<HTMLElement>(null),
    menuCard = useRef<HTMLElement>(null),
    bfPanel = useRef<HTMLElement>(null)
  useDialog(storyCard, open?.kind === 'story', close, '.k-row, .c-sub')
  useDialog(menuCard, open?.kind === 'menu', close, '.k-round, .c-sub')
  useDialog(bfPanel, open?.kind === 'bf', close, '.k-fab, .c-sub')
  const canSwipe = (dir: 1 | -1) => open?.kind === 'story' && open.i + dir >= 0 && open.i + dir < rest.length
  useElastic(storyCard, {
    edge: 'bottom', open: open?.kind === 'story', onDismiss: close, scroller: () => body.current,
    canSwipe, onSwipe: (dir) => { if (!canSwipe(dir) || open?.kind !== 'story') return false; setOpen({ ...open, i: open.i + dir }); return true },
  })
  useElastic(menuCard, { edge: 'bottom', open: open?.kind === 'menu', onDismiss: close, scroller: () => menuCard.current?.querySelector('.k-card-body') || null })
  useElastic(bfPanel, { edge: 'top', open: open?.kind === 'bf', onDismiss: close, scroller: () => bfPanel.current })

  const morePieces = pieces.length > 1 ? pieces.filter((p) => p.link !== own?.link).slice(0, 3) : []

  return (
    <div className={'k-root' + (collapsed ? ' collapsed' : '')}>
      <header className="k-bar paper paper-butter">
        <a className="k-lock" href="/" aria-label="makeyourmindup home">
          <Wordmark width={243} height={27} on="colour" />
        </a>
        {/* Both stay on screen all the way down, so the menu of industries and pages is always one press away. */}
        <div className="k-acts">
          <a className="k-fab nb-link" href="#subscribe-cards" aria-haspopup="dialog" onClick={e => { e.preventDefault(); subscription.show() }}>
            {SITE.brainFood.short}
          </a>
          <button className="k-round nb-link" type="button" aria-haspopup="dialog" onClick={() => setOpen({ kind: 'menu' })}>
            More
          </button>
        </div>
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
        <section className="k-intro paper paper-butter" aria-labelledby="k-h">
          <h1 id="k-h">
            <BillTitle text={QUESTION} set={BILL.openingPhone} desk={BILL.opening} runs={billLines(QUESTION, BILL.opening).map(l => l.text)} />
          </h1>
          <p className="k-lede">{openingLine(three)}</p>
          {!dated && <FirstScreenForm />}
          {isCurrent ? (
            <p className="k-when">
              <span>Today&rsquo;s edition</span> <time dateTime={snapshot.edition_date}>{day(snapshot.edition_date, 'long')}</time>
            </p>
          ) : <IssueLinks date={snapshot.edition_date} dated={dated} next={next} />}
          <div className="k-go">
            <a className={'k-start ' + (dated ? 'nb-btn' : 'nb-link')} href={three[0] ? '#k-' + three[0].item.id : '#today-cards'} onClick={e => { if (three[0]) toStory(e, three[0].item.id) }}>
              Start reading
            </a>
            <a className="k-why-us nb-link" href="/why">
              Why us
            </a>
          </div>
          <ol className="nb-rows k-rows">
            {three.map((s) => (
              <li key={s.item.id}>
                <a href={'#k-' + s.item.id} onClick={e => toStory(e, s.item.id)}>
                  <span className="k-k">{s.own?.label ?? roomLabel(s.item.subsector)}</span>
                  <span className="k-h">{s.item.headline}</span>
                  <Thumb src={pictureOf(s)} fallback={roomImage(s.item.subsector)} size={88} />
                </a>
              </li>
            ))}
          </ol>
          <div className="k-pick">
            <h2>{storyHeading(three.length, isCurrent)}</h2>
            <p>{PICKED}</p>
          </div>
          <h2 className="k-intro-l">Prioritise an industry</h2>
          <div className="k-chips" role="group" aria-label="Prioritise an industry">
            {[{ key: 'all', label: 'All industries' }, ...snapshot.subsectors].map((r) => (
              <button key={r.key} type="button" className="k-chip" aria-pressed={desk === r.key} onClick={() => select(r.key as Desk)}>
                <span>{r.label}</span>
              </button>
            ))}
          </div>
          <div className="k-tools">
            <GlanceButton className="k-glance" />
          </div>
        </section>

        <DeskNote room={cut.room} />
        {three.map((s, i) => {
          const shape = (i % 3) + 1
          const art = s.art?.url ? s.art : s.portrait
          const label = s.own?.label ?? roomLabel(s.item.subsector)
          const whyIn = cut.room && s.item.subsector === desk ? cut.whyIn : 'across the creative industries'
          return (
            <Fragment key={s.item.id}>
            <article tabIndex={-1} id={'k-' + s.item.id} data-story={s.item.id}
              className={'k-tcard paper paper-' + PAPERS[shape - 1] + ' s' + shape}>
              <figure className={'k-pic' + (s.own?.cover ? ' is-cover' : '')}>
                <Picture src={pictureOf(s)} fallback={roomImage(s.item.subsector)} priority={i === 0} large />
                {!s.own && (art?.credit && art.kind !== 'generated'
                  ? <Credit photo={art} />
                  : <figcaption className="k-cap">{art?.kind === 'generated' ? 'Illustration' : label}</figcaption>)}
              </figure>
              <div className="k-tx">
                <h2>
                  <a href={s.own ? s.own.link : href(s.item)}>
                    <Bill text={s.item.headline} set={BILL.storyPhone} />
                  </a>
                </h2>
                <p className="k-meta">
                  <span>{label}</span>{' '}
                  {s.own
                    ? <a href={s.own.link}>Read the piece on Substack</a>
                    : <a href={s.item.url} target="_blank" rel="noopener">{s.item.source}</a>}{' '}
                  <time dateTime={s.own ? s.own.date : s.item.date}>{s.own ? day(s.own.date, 'week') : dateOf(s.item.date)}</time>
                </p>
                <div className="k-words">
                  <p className="k-dek">{s.item.dek}</p>
                  {s.why && (
                    <p className="k-why">
                      <b>Why it matters {whyIn}.</b> {s.why}
                    </p>
                  )}
                </div>
                {s.item.question && (
                  <div className="k-sit">
                    <span>A question to think about</span>
                    <p>{s.item.question}</p>
                    {s.item.lenses && (
                      <ul aria-label="Why we picked it">
                        {s.item.lenses.map((l) => (
                          <li key={l}>{LENS[l]}</li>
                        ))}
                      </ul>
                    )}
                    {!s.own && <OwnAnswer id={s.item.id} />}
                  </div>
                )}
                <Save it={ofShown(snapshot.edition_date, s)} place="three" />
                {s.item.voices && <Voices voices={s.item.voices} className="k-vx" />}
              </div>
            </article>
            <Between i={i} place="phone" pictures={pictures} rooms={snapshot.subsectors} />
            </Fragment>
          )
        })}

        <WeekCards current={isCurrent} snapshot={snapshot} desk={desk} variant="phone" />
        {desk === 'all' && <BigMoves snapshot={snapshot} variant="phone" />}

        {rest.length > 0 && (
          <div className="k-more paper-page">
            {rest.length > 0 && (
              <>
                <h2 className="k-sec">More stories</h2>
                <div className="k-list">
                  {rest.map((s, i) => (
                    <a key={s.item.id} className="k-row" data-story={s.item.id} href={s.own?.link || s.item.url} aria-haspopup="dialog" onClick={e => showStory(e, i)}>
                      <span className="k-t">
                        <span className="k-p">
                          {roomLabel(s.item.subsector)} · {s.item.source} · {day(s.item.date)}
                        </span>
                        <span className="k-h">{s.item.headline}</span>
                      </span>
                      <Thumb src={pictureOf(s)} fallback={roomImage(s.item.subsector)} />
                    </a>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        <PieceSheet pieces={morePieces} voices={snapshot.piece_voices} place="phone" />
        <NumberSheet numbers={pictures.numbers} place="phone" />

        {/* The closing sheet: Brain Food by name, the one-step form, and the publication's lines. The form steps aside
            while the panel is open, so one address is never in two fields at once. */}
        <section id="subscribe-cards" className="k-done c-done paper paper-butter" aria-labelledby="k-done-h">
          <h2 id="k-done-h">
            <Bill text={SITE.brainFood.name} set={BILL.closingPhone} />
          </h2>
          <p className="k-done-p">Get {subscription.sending ? SITE.brainFood.end : SITE.brainFood.endWaiting}</p>
          <MembersLine />
          <div className={'k-done-form' + (open?.kind === 'bf' ? ' away' : '')}>
            <SubscribeForm />
          </div>
          <nav className="k-foot" aria-label="Publication">
            <a href="/numbers">The numbers</a>
            <a href="/saved">Your saves</a>
            <a href="/editions">Archive</a>
            <a href="/why">Why us</a>
            <a href="/members">Members</a>
            <a href="/terms">Terms</a>
            <a href="/privacy">Privacy</a>
          </nav>
          <p className="k-note">Summaries are written by machine and checked against the linked sources. Some images are illustrations.</p>
        </section>
      </main>

      <div data-scrim className={'k-scrim' + (open ? ' on' : '')} onClick={close} aria-hidden="true" />

      <section ref={storyCard} className={'k-card' + (open?.kind === 'story' ? ' on' : '')} role="dialog" aria-modal="true" aria-label={current?.item.headline || 'Story'} aria-hidden={open?.kind !== 'story'}>
        <Grab onClose={close} />
        {current && open?.kind === 'story' && (
          <>
            <div className="k-card-body" ref={body}>
              {pictureOf(current) && (
                <span className={'k-card-pic' + (current.own?.cover ? ' is-cover' : '')}>
                  <Picture src={pictureOf(current)} fallback={roomImage(current.item.subsector)} large priority />
                </span>
              )}
              {!current.own && photo?.credit && photo.kind !== 'generated' && <Credit photo={photo} />}
              <div className="k-kick">
                <span>
                  {open.i + 1} of {rest.length} · {current.own?.label ?? roomLabel(current.item.subsector)}
                </span>
                {current.art && current.art.kind === 'generated' && !current.own?.cover && <span className="k-illustration">Illustration</span>}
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
                  {!current.own && <OwnAnswer id={current.item.id} />}
                </div>
              )}
              <Save key={current.item.id} it={ofShown(snapshot.edition_date, current)} place="card" />
              <p className="k-src">
                <a href={current.item.url} target={current.own ? undefined : '_blank'} rel="noopener">
                  {current.own ? 'Read the piece on Substack' : current.item.source}
                </a>{' '}
                <time dateTime={current.item.date}>{dateOf(current.item.date)}</time>
              </p>
              {current.item.voices && <Voices voices={current.item.voices} className="k-vx" />}
            </div>
            <div className="k-card-foot">
              <button type="button" className="ghost" onClick={close}>
                Close
              </button>
              <button
                type="button"
                className="go"
                onClick={() => {
                  if (open.i < rest.length - 1) setOpen({ ...open, i: open.i + 1 })
                  else subscription.show()
                }}
              >
                {open.i < rest.length - 1 ? 'Next story' : 'Brain Food'}
              </button>
            </div>
          </>
        )}
      </section>

      <section ref={bfPanel} className={'k-top paper paper-butter' + (open?.kind === 'bf' ? ' on' : '')} role="dialog" aria-modal="true" aria-labelledby="k-bf-h" aria-describedby="k-about" aria-hidden={open?.kind !== 'bf'}>
        <div className="k-top-bar">
          <span className="k-top-k"><Pac className="pac-sm" /> {copy.when}</span>
          <button type="button" className="k-x" aria-label="Close" onClick={close}>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="2" fill="none" />
            </svg>
          </button>
        </div>
        <h2 id="k-bf-h" className="k-bf-h">{SITE.brainFood.name}</h2>
        <p className="k-bf-p" id="k-about">{copy.sheet}</p>
        {open?.kind === 'bf' && <SubscribeForm />}
        <MembersLine className="k-bf-p" />
        <div className="k-bf-week">
          <h3 className="k-label">In this Edition</h3>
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
          <h2 className="k-label">Prioritise an industry</h2>
          {[{ key: 'all', label: 'All industries' }, ...snapshot.subsectors].map((r) => {
            const n = r.key === 'all' ? snapshot.items.length : snapshot.items.filter((s) => s.subsector === r.key).length
            return (
              <button
                key={r.key}
                type="button"
                className={'k-mrow' + (desk === r.key ? ' on' : '')}
                onClick={() => {
                  choseDesk.current = true
                  select(r.key as Desk)
                  close()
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
                <small>{desk === r.key ? 'Reading' : isCurrent ? n + ' today' : n === 1 ? 'One story' : n + ' stories'}</small>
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
                  <path d={m.d} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="miter" />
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
