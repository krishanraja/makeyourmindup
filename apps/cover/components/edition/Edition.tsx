'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { keys, type Desk, type Lens, type Piece, type Snapshot } from '@/lib/hub'
import { EditionMotion } from './EditionMotion'
import { EditionLinks } from './EditionLinks'
import { StoryList } from './StoryList'
import { storyPath } from '@/lib/desks'
import { recut } from '@/lib/edition'
import { FullFeed } from './Reading'
import { Pac } from '../Pac'
import { Credit, Picture, Source } from './Story'
import { SubscribeForm, SubscribeSheet, openSubscribe } from './Subscribe'
import { CardsEdition } from './CardsEdition'
import { Glance, GlanceButton } from '../Glance'
import { Wordmark } from '../Wordmark'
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
      timeZone: 'UTC',
    })
    .replace(',', '')
}

const LENS_LABEL: Record<Lens, string> = { idea: 'An idea', angle: 'Another angle', question: 'A question' }

/** One of today's three: the same shape every time, so the page is predictable to read. */
function Three({ story: s, n, snapshot, dated, whyIn }: { story: Story; n: number; snapshot: Snapshot; dated: boolean; whyIn: string }) {
  const art = s.art?.url ? s.art : s.portrait
  const room = snapshot.subsectors.find((r) => r.key === s.item.subsector)?.label
  return (
    <article className="c-story" id={s.item.id}>
      {art && (
        <figure className="c-fig">
          <Picture src={art.url} priority={n === 1} />
          {art.kind === 'person' ? <Credit photo={art} /> : <figcaption className="c-cap">Illustration</figcaption>}
        </figure>
      )}
      <div className="c-body">
        <div className="c-kicker">
          <span className="c-n">{n}</span>
          <span>
            {room}
            {s.sub && ' · ' + s.sub}
          </span>
        </div>
        <h2>
          <a href={dated ? storyPath(snapshot.edition_date, s.item.id) : s.item.url}>{s.item.headline}</a>
        </h2>
        <p className="c-dek">{s.item.dek}</p>
        <p className="c-why">
          <b>Why it matters {whyIn}.</b> {s.why}
        </p>
        {s.item.question && (
          <div className="c-sit">
            <span className="c-sit-k">A question to sit with</span>
            <p className="c-q">{s.item.question}</p>
            {s.item.lenses && (
              <ul className="c-lens" aria-label="Picked because it offers">
                {s.item.lenses.map((l) => (
                  <li key={l}>{LENS_LABEL[l]}</li>
                ))}
              </ul>
            )}
          </div>
        )}
        <Source n={s.item} snapshot={snapshot} />
      </div>
    </article>
  )
}

/** One of Krish's own pieces is always on the page (Krish, 2 Dec 2026: "ensure at least one of my Substack pieces makes
 *  the page at all times, even if its an older one"): the newest, with its own date, so an older one is never passed off
 *  as new. */
function LatestPiece({ piece }: { piece: Piece }) {
  return (
    <a className="c-piece" href={piece.link}>
      {piece.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={piece.image} alt="" loading="lazy" />
      )}
      <span className="c-piece-t">
        <span className="c-piece-k">Latest piece{piece.series ? ' · ' + piece.series : ''}</span>
        <span className="c-piece-h">{piece.title}</span>
        {piece.blurb && <span className="c-piece-p">{piece.blurb}</span>}
        <span className="c-piece-d">{dayLabel(piece.date)} · Read on Substack</span>
      </span>
    </a>
  )
}

export default function Edition({
  snapshot,
  isFixture,
  pieces,
  dated = false,
  days = [],
}: {
  snapshot: Snapshot
  isFixture: boolean
  pieces: Piece[]
  dated?: boolean
  /** Dates with a published edition, newest first, for the week strip in At a glance. */
  days?: string[]
}) {
  const [desk, setDesk] = useState<Desk>('all'),
    [feed, setFeed] = useState(false)
  const origin = useRef({ y: 0 })
  useEffect(() => {
    try {
      const saved = localStorage.getItem('mymu-desk')
      if (!dated && keys.some((k) => k === saved)) setDesk(saved as Desk)
    } catch {}
  }, [dated])
  function select(d: Desk) {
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
  const cut = recut(snapshot, desk, isFixture)
  const three = [cut.lead, ...cut.things].slice(0, 3)
  const shown = new Set(three.map((s) => s.item.id))
  const remaining = snapshot.items.filter((n) => !shown.has(n.id))
  const whyIn = cut.room ? cut.whyIn : 'across the creative industries'
  const words = ['', 'one', 'two', 'three'][three.length] || 'brief'
  return (
    <>
    <SubscribeSheet />
    <Glance snapshot={snapshot} piece={pieces[0]} days={days} isFixture={isFixture} />
    {!feed && <CardsEdition snapshot={snapshot} isFixture={isFixture} pieces={pieces} desk={desk} select={select} />}
    <div className="edition-page calm evening calm-desktop">
      {feed ? (
        <>
          <EditionMotion key={desk} light />
          <FullFeed snapshot={snapshot} initial={desk} close={closeFeed} dated={!isFixture} />
        </>
      ) : (
        <>
          <a className="skip" href="#today">
            Skip to today's stories
          </a>
          <header className="c-head">
            <div className="c-bar">
              <a className="c-home" href="/" aria-label="Make Your Mind Up, home">
                <Wordmark width={238} height={23} />
              </a>
              <span className="c-when">
                <span className="lg">{dayLabel(snapshot.edition_date)} · Morning edition</span>
                <span className="sm">{dayLabel(snapshot.edition_date, true)}</span>
              </span>
              <GlanceButton className="c-glance" />
              <button className="c-sub" type="button" onClick={openSubscribe}>
                <Pac />
                Brain Food: Weekly Digest
              </button>
            </div>
          </header>
          <main className="c-wrap" id="today">
            <section className="c-open">
              <h1>
                Today, <em>in {words}.</em>
              </h1>
              <p>
                Three AI stories from the creative industries, read in a few minutes. Each one picked to give you an
                idea, another angle and a question to take into your day.
              </p>
              <label className="c-for">
                <span>For</span>
                <select value={desk} onChange={(e) => select(e.target.value as Desk)} aria-label="Choose your industry">
                  <option value="all">All six industries</option>
                  {snapshot.subsectors.map((r) => (
                    <option key={r.key} value={r.key}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </label>
            </section>
            {three.map((s, i) => (
              <Three key={s.item.id} story={s} n={i + 1} snapshot={snapshot} dated={!isFixture} whyIn={whyIn} />
            ))}
            {pieces[0] && <LatestPiece piece={pieces[0]} />}
            <section className="c-done" id="subscribe" aria-labelledby="doneH">
              <div>
                <h2 id="doneH">That's today. You're done.</h2>
                <p>
                  Get <b>Brain Food: Weekly Digest</b>, the week's best in one email every Saturday. Free.
                </p>
              </div>
              <SubscribeForm />
            </section>
            {dated && remaining.length > 0 && (
              <section aria-labelledby="more-stories" className="c-rest">
                <h2 id="more-stories">More from this edition</h2>
                <StoryList anchors dated={!isFixture} stories={remaining.map((item) => ({ date: snapshot.edition_date, item }))} />
              </section>
            )}
            <nav className="c-more" aria-label="More from today">
              {remaining.length > 0 && (
                <button type="button" className="c-feed" onClick={openFeed}>
                  Everything else today <span>{remaining.length} stories</span>
                </button>
              )}
              <a href="/editions">
                The archive <span>Every edition</span>
              </a>
            </nav>
            {pieces.length > 1 && (
              <section className="c-pieces" aria-labelledby="piecesH">
                <h2 id="piecesH">More pieces</h2>
                <ul>
                  {pieces.slice(1, 3).map((p) => (
                    <li key={p.link}>
                      <a href={p.link}>{p.title}</a>
                      <span>
                        {p.series ? p.series + ' · ' : ''}
                        {dayLabel(p.date, true)}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            <footer className="c-foot">
              <EditionLinks date={isFixture ? undefined : snapshot.edition_date} />
              <p>The panel checks machine-written summaries of the linked sources, and some images are illustrative.</p>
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
