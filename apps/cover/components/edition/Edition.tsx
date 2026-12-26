'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { keys, type Desk, type Lens, type Piece, type Snapshot } from '@/lib/hub'
import { EditionMotion } from './EditionMotion'
import { EditionLinks } from './EditionLinks'
import { StoryList } from './StoryList'
import { watchReadingPosition } from './reading-position'
import { editionPath, fullDate, storyPath } from '@/lib/desks'
import { DeskNote, IssueLinks } from './Issue'
import { editionView, type OwnPiece } from '@/lib/edition'
import { FullFeed } from './Reading'
import { Pac } from '../Pac'
import { Credit, Picture, Source } from './Story'
import { MembersLine, SubscribeForm, SubscribeSheet, SubscriptionProvider, useSubscription } from './Subscribe'
import { editionEnds } from '@/lib/publication-data'
import { useUntil } from '../useUntil'
import { SITE } from '@/lib/content'
import { CardsEdition } from './CardsEdition'
import { Opener } from './Opener'
import { roomImage } from '@/lib/room-images'
import { Glance, GlanceButton } from '../Glance'
import { Wordmark } from '../Wordmark'
import { WeekCards } from './WeekCards'
import { BigMoves } from './BigMoves'
import { Voices } from './Voices'
import type { Story } from '@/lib/edition'
import './edition.css'
import './discovery.css'
import './calm.css'

function dayLabel(date: string, short = false) {
  return new Date(date)
    .toLocaleDateString('en-GB', {
      weekday: short ? 'short' : 'long',
      day: 'numeric',
      month: short ? 'short' : 'long',
      timeZone: 'Europe/London',
    })
    .replace(',', '')
}

const LENS_LABEL: Record<Lens, string> = { idea: 'An idea', angle: 'Another angle', question: 'A question' }

/** One of today's three: the same shape every time, so the page is predictable to read. */
function Three({ story: s, n, snapshot, dated, whyIn }: { story: Story; n: number; snapshot: Snapshot; dated: boolean; whyIn: string }) {
  const art = s.art?.url ? s.art : s.portrait
  const room = s.own?.label ?? snapshot.subsectors.find((r) => r.key === s.item.subsector)?.label
  const href = s.own ? s.own.link : dated ? storyPath(snapshot.edition_date, s.item.id) : s.item.url
  return (
    <article tabIndex={-1} className={'c-story' + (s.item.voices ? ' has-vx' : '')} id={s.item.id}>
      {/* The left column is what the story looks like and what people say about it; the right is what happened and what
          to think. Each column has one job, so a card with comments stays as tidy as one without. */}
      <div className="c-side">
        <figure className={'c-fig' + (s.own?.cover ? ' is-cover' : '')}>
          <Picture src={art?.url || roomImage(s.item.subsector)} fallback={roomImage(s.item.subsector)} priority={n === 1} />
          {!s.own && (art?.credit && art.kind !== 'generated'
            ? <Credit photo={art} />
            : <figcaption className="c-cap">{art?.kind === 'generated' ? 'Illustration' : room}</figcaption>)}
        </figure>
        {s.item.voices && <Voices voices={s.item.voices} className="c-vx" />}
      </div>
      <div className="c-body">
        <div className="c-kicker">
          <span className="c-n">{n}</span>
          <span>
            {s.own ? 'In depth · ' + dayLabel(s.own.date, true) : room}
            {s.sub && ' · ' + s.sub}
          </span>
        </div>
        <h2>
          <a href={href}>{s.item.headline}</a>
        </h2>
        <p className="c-dek">{s.item.dek}</p>
        {s.why && (
          <p className="c-why">
            <b>Why it matters {whyIn}.</b> {s.why}
          </p>
        )}
        {s.item.question && (
          <div className="c-sit">
            <span className="c-sit-k">A question to think about</span>
            <p className="c-q">{s.item.question}</p>
            {s.item.lenses && (
              <ul className="c-lens" aria-label="Why we picked it">
                {s.item.lenses.map((l) => (
                  <li key={l}>{LENS_LABEL[l]}</li>
                ))}
              </ul>
            )}
          </div>
        )}
        {s.own ? (
          <p className="prov">
            <a href={s.own.link}>Read the piece on Substack</a> · {dayLabel(s.own.date, true)}
          </p>
        ) : (
          <Source n={s.item} snapshot={snapshot} />
        )}
      </div>
    </article>
  )
}

type EditionProps = {
  snapshot: Snapshot
  isFixture: boolean
  pieces: Piece[]
  current: boolean
  next?: string
  dated?: boolean
  /** Dates with a published edition, newest first, for the week strip in At a glance. */
  days?: string[]
  /** The publication's own piece for today's three, and its place (lib/edition.ts ownPick). */
  own?: { piece: OwnPiece; at: number } | null
}

export default function Edition({ sendingUntil = 0, ...props }: EditionProps & { sendingUntil?: number }) {
  const current = useUntil(props.current ? editionEnds(props.snapshot.edition_date) : 0)
  return <SubscriptionProvider sendingUntil={sendingUntil}><EditionBody {...props} current={current} /></SubscriptionProvider>
}

function EditionBody({
  snapshot,
  isFixture,
  current,
  next,
  pieces,
  dated = false,
  days = [],
  own = null,
}: EditionProps) {
  const { sending, phone, ready, show } = useSubscription()
  const [desk, setDesk] = useState<Desk>('all'),
    [feed, setFeed] = useState(false)
  const origin = useRef({ y: 0 })
  useEffect(() => {
    if (dated && !phone && !feed) return watchReadingPosition()
  }, [dated, phone, feed])
  useEffect(() => {
    if (dated) return
    const restore = () => {
      let saved: string | null = null
      try { saved = localStorage.getItem('mymu-desk') } catch {}
      const preferred = keys.find(key => key === saved) ?? 'all'
      let id = ''
      try { id = decodeURIComponent(location.hash.slice(1)) } catch {}
      const story = snapshot.items.find(item => item.id === id)
      if (!story) {
        if (!id) setDesk(preferred)
        return
      }
      // A saved desk cannot hide the story in a link. Try the saved view and
      // the shared story's desk without changing the reader's preference.
      const choices: Desk[] = [preferred, 'all', story.subsector]
      const match = choices.find(key => editionView(snapshot, key, own, isFixture).three.some(s => s.item.id === id))
      if (!match) {
        location.replace(storyPath(snapshot.edition_date, id))
        return
      }
      setDesk(match)
      if (!matchMedia('(max-width: 760px)').matches) requestAnimationFrame(() => {
        const target = document.getElementById(id)
        target?.scrollIntoView({ block: 'start', behavior: 'instant' })
        target?.focus({ preventScroll: true })
      })
    }
    restore()
    addEventListener('hashchange', restore)
    return () => removeEventListener('hashchange', restore)
  }, [dated, snapshot, own, isFixture])
  function select(d: Desk) {
    if (location.hash) history.replaceState(history.state, '', location.pathname + location.search)
    setDesk(d)
    try {
      localStorage.setItem('mymu-desk', d)
    } catch {}
  }
  function openFeed() {
    origin.current = { y: window.scrollY }
    setFeed(true)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
  const closeFeed = useCallback(() => {
    setFeed(false)
    requestAnimationFrame(() => {
      document.querySelector<HTMLButtonElement>('.c-more .c-feed')?.focus({ preventScroll: true })
      window.scrollTo({ top: origin.current.y, behavior: 'instant' })
    })
  }, [])
  useEffect(() => {
    if ((phone || !current) && feed) closeFeed()
  }, [phone, current, feed, closeFeed])
  const view = useMemo(() => editionView(snapshot, desk, own, isFixture), [snapshot, desk, own, isFixture])
  const { cut, three, remaining } = view
  const archive = dated || !current
  const stamp = current ? dayLabel(snapshot.edition_date) : fullDate(snapshot.edition_date)
  return (
    <>
    <noscript>
      <style>{'.c-done .bf-form,.k-root .k-intro-l,.k-root .k-chips,.k-root .k-glance,.k-root .k-round,.calm .c-glance,.calm .op .c-for,.calm .c-more button.c-feed{display:none}'}</style>
    </noscript>
    <SubscribeSheet />
    <Glance current={current} snapshot={snapshot} piece={pieces[0]} days={days} isFixture={isFixture} desk={desk} />
    {!feed && <CardsEdition view={view} current={current} dated={dated} next={next} snapshot={snapshot} isFixture={isFixture} pieces={pieces} desk={desk} select={select} />}
    <div className="edition-page calm evening calm-desktop">
      {feed ? (
        <>
          <EditionMotion key={desk} light />
          <FullFeed snapshot={snapshot} initial="all" close={closeFeed} dated={!isFixture} />
        </>
      ) : (
        <>
          <a className="skip" href="#today">
            Skip to the stories
          </a>
          <header className="c-head">
            <div className="c-bar">
              <a className="c-home" href="/" aria-label="Make Your Mind Up, home">
                <Wordmark width={204} height={23} />
              </a>
              <span className="c-when">
                <span className="lg">{stamp} · {current ? 'Morning edition' : dated ? 'Archive' : 'Latest available'}</span>
                <span className="sm">{dayLabel(snapshot.edition_date, true)}</span>
              </span>
              <GlanceButton className="c-glance" />
              <a className="c-sub" href="#subscribe" aria-haspopup="dialog" onClick={e => { e.preventDefault(); show() }}>
                <Pac />
                {SITE.brainFood.short}
              </a>
            </div>
          </header>
          <main className="c-wrap" id="today">
            {!current && <IssueLinks date={snapshot.edition_date} dated={dated} next={next} />}
            <Opener three={three} current={current} snapshot={snapshot} desk={desk} select={select} dateLabel={stamp} signup={!dated} />
            <DeskNote room={cut.room} />
            {three.map((s, i) => (
              <Three key={s.item.id} story={s} n={i + 1} snapshot={snapshot} dated={!isFixture && !archive}
                whyIn={cut.room && s.item.subsector === desk ? cut.whyIn : 'across the creative industries'} />
            ))}
            <WeekCards current={current} snapshot={snapshot} desk={desk} variant="desk" />
            {desk === 'all' && <BigMoves snapshot={snapshot} variant="desk" />}
            <section className="c-done" id="subscribe" aria-labelledby="doneH">
              <div>
                <h2 id="doneH">{SITE.brainFood.name}</h2>
                <p>
                  Get {sending ? SITE.brainFood.end : SITE.brainFood.endWaiting}
                </p>
                <MembersLine />
              </div>
              <SubscribeForm inline="site-end" />
            </section>
            {archive && remaining.length > 0 && (
              <section aria-labelledby="more-stories" className="c-rest">
                <h2 id="more-stories">More from this edition</h2>
                <StoryList anchors dated={!isFixture} stories={remaining.map((item) => ({ date: snapshot.edition_date, item }))} />
              </section>
            )}
            <nav className="c-more" aria-label="More from this edition">
              {!archive && remaining.length > 0 && (ready ? (
                <button type="button" className="c-feed" onClick={openFeed}>
                  All stories <span>{snapshot.items.length} in this edition</span>
                </button>
              ) : <a href={editionPath(snapshot.edition_date)}>All stories in this edition</a>)}
              {!current && dated && <a href="/">Latest edition <span>Back to the cover</span></a>}
              <a href="/editions">
                The archive <span>Every edition</span>
              </a>
            </nav>
            {pieces.length > 1 && (
              <section className="c-pieces" aria-labelledby="piecesH">
                <h2 id="piecesH">More pieces</h2>
                <ul>
                  {pieces.filter((p) => p.link !== own?.piece.link).slice(0, 3).map((p) => (
                    <li key={p.link}>
                      <a href={p.link}>{p.title}</a>
                      <span>
                        {dayLabel(p.date, true)}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            <footer className="c-foot">
              <EditionLinks date={isFixture ? undefined : snapshot.edition_date} />
              <p>Summaries are written by machine and checked against the linked sources. Some images are illustrations.</p>
              <nav aria-label="Publication">
                <a href="/members">Members</a> · <a href="/terms">Terms</a> · <a href="/privacy">Privacy</a>
              </nav>
            </footer>
          </main>
        </>
      )}
    </div>
    </>
  )
}
