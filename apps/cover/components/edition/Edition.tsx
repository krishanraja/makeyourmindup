'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { Desk, Lens, Piece, Sector, Snapshot } from '@/lib/hub'
import { EditionMotion } from './EditionMotion'
import { EditionLinks } from './EditionLinks'
import { StoryList } from './StoryList'
import { storyPath } from '@/lib/desks'
import { recut, pieceStory, withPiece, type AskItem, type OwnPiece } from '@/lib/edition'
import { chosen, deskLimit, loadDesks, myDesksOn, saveDesks, toggleDesk } from '@/lib/my-desks'
import { DeskTools, useDeskSetCount } from './MyDesks'
import { FullFeed } from './Reading'
import { Pac } from '../Pac'
import { Credit, Picture, Source } from './Story'
import { MembersLine, SubscribeForm, SubscribeSheet, openSubscribe } from './Subscribe'
import { SaveMark, SavedButton } from './Save'
import { SavedSheet } from './Saved'
import { cardEntry } from '@/lib/saves'
import { SITE } from '@/lib/content'
import { CardsEdition } from './CardsEdition'
import { Opener } from './Opener'
import { DEFAULT_IMAGE, roomImage } from '@/lib/room-images'
import { Glance, GlanceButton } from '../Glance'
import { Wordmark } from '../Wordmark'
import { WeekCards } from './WeekCards'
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
      timeZone: 'UTC',
    })
    .replace(',', '')
}

const LENS_LABEL: Record<Lens, string> = { idea: 'An idea', angle: 'Another angle', question: 'A question' }

/** One of today's three: the same shape every time, so the page is predictable to read. The week's question card (/q)
 *  draws it compact, so the question, the three and the sign-up fit one phone screen: no picture, comments, summary,
 *  why it matters, source line or question of its own (the card's question stands above all three; the headline still
 *  opens the story with its source). `surface` names where a Save
 *  was pressed, for the count. */
export function Three({ story: s, n, snapshot, dated, whyIn, compact = false, surface = 'card' }: {
  story: Story
  n: number
  snapshot: Snapshot
  dated: boolean
  whyIn: string
  compact?: boolean
  surface?: string
}) {
  const art = s.art?.url ? s.art : s.portrait
  const room = s.own?.label ?? snapshot.subsectors.find((r) => r.key === s.item.subsector)?.label
  const href = s.own ? s.own.link : dated ? storyPath(snapshot.edition_date, s.item.id) : s.item.url
  return (
    <article className={'c-story' + (s.item.voices && !compact ? ' has-vx' : '') + (compact ? ' is-compact' : '')} id={s.item.id}>
      {/* The left column is what the story looks like and what people say about it; the right is what happened and what
          to think. Each column has one job, so a card with comments stays as tidy as one without. */}
      {!compact && <div className="c-side">
        <figure className={'c-fig' + (s.own?.cover ? ' is-cover' : '')}>
          <Picture src={art?.url || roomImage(s.item.subsector)} fallback={roomImage(s.item.subsector)} priority={n === 1} />
          {s.own ? null : art?.kind === 'person' ? <Credit photo={art} /> : <figcaption className="c-cap">{art ? 'Illustration' : room}</figcaption>}
        </figure>
        {s.item.voices && <Voices voices={s.item.voices} className="c-vx" />}
      </div>}
      <div className="c-body">
        <div className="c-kicker">
          <span className="c-n">{n}</span>
          <span>
            {room}
            {s.sub && ' · ' + s.sub}
          </span>
        </div>
        <h2>
          <a href={href}>{s.item.headline}</a>
        </h2>
        {!compact && <p className="c-dek">{s.item.dek}</p>}
        {!compact && s.why && (
          <p className="c-why">
            <b>Why it matters {whyIn}.</b> {s.why}
          </p>
        )}
        {!compact && s.item.question && (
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
        {compact ? null : s.own ? (
          <p className="prov">
            <a href={s.own.link}>Read the piece on Substack</a> · {dayLabel(s.own.date, true)}
          </p>
        ) : (
          <Source n={s.item} snapshot={snapshot} />
        )}
        {/* The fallback edition has no dated page, so nothing on it can be saved. */}
        {dated && <SaveMark entry={cardEntry(s, snapshot.edition_date)} surface={surface} />}
      </div>
    </article>
  )
}

export default function Edition({
  snapshot,
  isFixture,
  pieces,
  dated = false,
  days = [],
  own = null,
  week = [],
}: {
  snapshot: Snapshot
  isFixture: boolean
  pieces: Piece[]
  /** The last seven editions' stories for Ask about this week (lib/edition.ts weekItems). Empty while My desks is off. */
  week?: AskItem[]
  dated?: boolean
  /** Dates with a published edition, newest first, for the week strip in At a glance. */
  days?: string[]
  /** The publication's own piece for today's three, and its place (lib/edition.ts ownPick). */
  own?: { piece: OwnPiece; at: number } | null
}) {
  // The reader's desks (lib/my-desks.ts): one, as before, unless My desks is on, when up to three reorder today's three.
  // Kept under mymu-desks, read from the old mymu-desk once. A dated edition opens on all industries, as it always has.
  const multi = myDesksOn(),
    limit = deskLimit(multi)
  const [list, setList] = useState<Sector[]>([]),
    [feed, setFeed] = useState(false)
  const desk: Desk = list[0] ?? 'all',
    picks = chosen(list)
  const origin = useRef({ y: 0 })
  const countDesks = useDeskSetCount()
  useEffect(() => {
    try {
      if (!dated) setList(loadDesks(localStorage, limit))
    } catch {}
  }, [dated, limit])
  function select(d: Desk) {
    const next = toggleDesk(list, d, limit)
    setList(next)
    try {
      saveDesks(localStorage, next)
    } catch {}
    if (multi) countDesks(next.length)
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
  const cut = recut(snapshot, picks, isFixture)
  // Today's three: two news stories and one of the publication's own pieces, in the same card (Krish, 2 Dec 2026).
  const labels = Object.fromEntries(snapshot.subsectors.map((r) => [r.key, r.label]))
  const three = withPiece([cut.lead, ...cut.things], own ? { story: pieceStory(own.piece, labels), at: own.at } : null)
  const shown = new Set(three.map((s) => s.item.id))
  const remaining = snapshot.items.filter((n) => !shown.has(n.id))
  const whyIn = cut.whyIn
  return (
    <>
    <SubscribeSheet />
    <SavedSheet />
    <Glance snapshot={snapshot} piece={pieces[0]} days={days} isFixture={isFixture} desk={desk} />
    {!feed && (
      <CardsEdition snapshot={snapshot} isFixture={isFixture} pieces={pieces} own={own} desk={desk} select={select} picks={picks} multi={multi}
        tools={multi ? <DeskTools three={three} dateLabel={dayLabel(snapshot.edition_date)} week={week} fixture={isFixture} /> : null} />
    )}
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
                <Wordmark width={204} height={23} />
              </a>
              <span className="c-when">
                <span className="lg">{dayLabel(snapshot.edition_date)} · Morning edition</span>
                <span className="sm">{dayLabel(snapshot.edition_date, true)}</span>
              </span>
              <GlanceButton className="c-glance" />
              <SavedButton className="c-saved" />
              <button className="c-sub" type="button" onClick={openSubscribe}>
                <Pac />
                {SITE.brainFood.short}
              </button>
            </div>
          </header>
          <main className="c-wrap" id="today">
            <Opener three={three} snapshot={snapshot} desk={desk} select={select} dateLabel={dayLabel(snapshot.edition_date)} picks={picks} multi={multi} />
            {three.map((s, i) => (
              <Three key={s.item.id} story={s} n={i + 1} snapshot={snapshot} dated={!isFixture} whyIn={whyIn} />
            ))}
            {multi && <DeskTools three={three} dateLabel={dayLabel(snapshot.edition_date)} week={week} fixture={isFixture} />}
            <WeekCards snapshot={snapshot} desk={desk} variant="desk" saves={!isFixture} />
            <section className="c-done" id="subscribe" aria-labelledby="doneH">
              <div>
                <h2 id="doneH">That's all of today's stories</h2>
                <p>
                  Get <b>{SITE.brainFood.name}</b>, {SITE.brainFood.end}
                </p>
                <MembersLine />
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
                  More stories <span>{remaining.length} today</span>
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
