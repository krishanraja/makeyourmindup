'use client'

import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { keys, type Desk, type Lens, type Piece, type Snapshot } from '@/lib/hub'
import { EditionLinks } from './EditionLinks'
import { StoryList } from './StoryList'
import { watchReadingPosition } from './reading-position'
import { editionPath, fullDate, storyPath } from '@/lib/desks'
import { DeskNote, IssueLinks } from './Issue'
import { editionView, type OwnPiece } from '@/lib/edition'
import { FullFeed } from './Reading'
import { Credit, dateOf, Percent, Picture } from './Story'
import { MembersLine, SubscribeForm, SubscribeSheet, SubscriptionProvider, useSubscription } from './Subscribe'
import { editionEnds } from '@/lib/publication-data'
import { useUntil } from '../useUntil'
import { SITE } from '@/lib/content'
import { Magazine } from './Magazine'
import { CardsEdition } from './CardsEdition'
import { Opener } from './Opener'
import { roomImage } from '@/lib/room-images'
import { Glance, GlanceButton } from '../Glance'
import { Wordmark } from '../Wordmark'
import { WeekCards } from './WeekCards'
import { BigMoves } from './BigMoves'
import type { PictureData } from '../pictures/Pictures'
import { NumberSheet } from '../pictures/NumberSheet'
import { PieceSheet } from '../pictures/PieceSheet'
import { Between } from './Between'
import { OwnAnswer } from '@/components/own/OwnAnswer'
import { Save } from '@/components/saves/Save'
import { ofShown } from '@/lib/saves'
import { Voices } from './Voices'
import { Bill } from '../Bill'
import { BILL } from '@/lib/bill'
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

/** The colour of each story's sheet, in turn: coral, lilac, mint, and round again. */
const PAPERS = ['coral', 'lilac', 'mint'] as const

/**
 * One of today's stories: a full sheet of colour in the News Bill look (Ruling, Krish, 2026-12-25: this venture takes
 * the look he approved from pictures). The headline is set to the measure; a narrow column beside the words holds the
 * industry, the source and the date; the question stands without a box; what readers say follows under a rule. The
 * photograph bleeds off one edge: on the right for the first story, under a full-width headline for the second, on the
 * left for the third. Every part that was on the old card is here, in the same words.
 */
function Three({ story: s, n, snapshot, dated, whyIn }: { story: Story; n: number; snapshot: Snapshot; dated: boolean; whyIn: string }) {
  const art = s.art?.url ? s.art : s.portrait
  const room = s.own?.label ?? snapshot.subsectors.find((r) => r.key === s.item.subsector)?.label
  const href = s.own ? s.own.link : dated ? storyPath(snapshot.edition_date, s.item.id) : s.item.url
  const shape = ((n - 1) % 3) + 1
  const stocks = s.own ? [] : s.item.tickers.filter((k) => snapshot.ticker.stocks[k])
  return (
    <article tabIndex={-1} className={'c-story paper paper-' + PAPERS[shape - 1] + ' s' + shape + (s.item.voices ? ' has-vx' : '')} id={s.item.id}>
      <figure className={'c-fig' + (s.own?.cover ? ' is-cover' : '')}>
        <Picture src={art?.url || roomImage(s.item.subsector)} fallback={roomImage(s.item.subsector)} priority={n === 1} large />
        {!s.own && (art?.credit && art.kind !== 'generated'
          ? <Credit photo={art} />
          : <figcaption className="c-cap">{art?.kind === 'generated' ? 'Illustration' : room}</figcaption>)}
      </figure>
      <div className="c-body">
        <h2>
          <a href={href}>
            <Bill text={s.item.headline} set={shape === 2 ? BILL.storyWide : BILL.story} />
          </a>
        </h2>
        <div className="c-mg">
          <div className="c-meta">
            <p className="c-kicker">
              {room}
              {s.sub && <> <span>{s.sub}</span></>}
            </p>
            {s.own ? (
              <p className="prov">
                <a href={s.own.link}>Read the piece on Substack</a> <time dateTime={s.own.date}>{dayLabel(s.own.date, true)}</time>
              </p>
            ) : (
              <p className="prov">
                <a href={s.item.url} target="_blank" rel="noopener">
                  {s.item.source}
                </a>{' '}
                <time dateTime={s.item.date}>{dateOf(s.item.date)}</time>
                {stocks.map((k) => (
                  <span className="tk" key={k}>
                    {' '}{k} <Percent value={snapshot.ticker.stocks[k].day_pct} />
                  </span>
                ))}
              </p>
            )}
          </div>
          <div className="c-tx">
            <p className="c-dek">{s.item.dek}</p>
            {s.why && (
              <p className="c-why">
                <b>Why it matters {whyIn}.</b> {s.why}
              </p>
            )}
          </div>
        </div>
        {s.item.question && (
          <div className="c-sit c-mg">
            <p className="c-sit-k">A question to think about</p>
            <div>
              <p className="c-q">{s.item.question}</p>
              {s.item.lenses && (
                <ul className="c-lens" aria-label="Why we picked it">
                  {s.item.lenses.map((l) => (
                    <li key={l}>{LENS_LABEL[l]}</li>
                  ))}
                </ul>
              )}
              {!s.own && <OwnAnswer id={s.item.id} />}
            </div>
          </div>
        )}
        <Save it={ofShown(snapshot.edition_date, s)} place="three" />
        {s.item.voices && <Voices voices={s.item.voices} className="c-vx" />}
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
  readersOpen?: boolean
  /** The pictures between the stories. The archive has none: they show today, not the day of the edition. */
  pictures?: PictureData
}

const NO_PICTURES: PictureData = { headlines: null, tools: null, shares: null, numbers: [] }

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
  readersOpen = false,
  pictures = NO_PICTURES,
}: EditionProps) {
  const { sending, phone, ready, show } = useSubscription()
  const [desk, setDesk] = useState<Desk>('all'),
    [feed, setFeed] = useState(false)
  const [magazine, setMagazine] = useState(false)
  const [failed, setFailed] = useState(false)
  const fallback = useCallback(() => setFailed(true), [])
  useEffect(() => {
    if (dated || isFixture || new URLSearchParams(location.search).get('view') === 'list') return
    const phoneScreen = matchMedia('(max-width: 760px), (pointer: coarse) and (max-height: 540px) and (max-width: 1024px)')
    const adapt = () => setMagazine(phoneScreen.matches)
    adapt()
    phoneScreen.addEventListener('change', adapt)
    return () => phoneScreen.removeEventListener('change', adapt)
  }, [dated, isFixture])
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
  if (magazine && !failed && !dated && three.length) return (
    <Magazine key={desk} snapshot={snapshot} three={three} remaining={remaining} chart={pictures.headlines} desk={desk} select={select} readersOpen={readersOpen} fallback={fallback} />
  )
  const archive = dated || !current
  const stamp = current ? dayLabel(snapshot.edition_date) : fullDate(snapshot.edition_date)
  return (
    <>
    <noscript>
      <style>{'.c-done .bf-form,.k-root .k-intro-l,.k-root .k-chips,.k-root .k-glance,.k-root .k-round,.calm .c-glance,.calm .c-head .c-for,.calm .c-more button.c-feed{display:none}'}</style>
    </noscript>
    <SubscribeSheet />
    <Glance current={current} snapshot={snapshot} piece={pieces[0]} days={days} isFixture={isFixture} desk={desk} />
    {!feed && <CardsEdition view={view} current={current} dated={dated} next={next} snapshot={snapshot} isFixture={isFixture} pieces={pieces} desk={desk} select={select} pictures={pictures} />}
    <div className="edition-page calm evening calm-desktop">
      {feed ? (
        <FullFeed snapshot={snapshot} initial="all" close={closeFeed} dated={!isFixture} />
      ) : (
        <>
          <a className="skip" href="#today">
            Skip to the stories
          </a>
          {/* One butter sheet from the top of the window: the header, then the opening poster. The header scrolls away
              with the page, as pictured; Brain Food is at the top and again on the closing sheet. */}
          <header className="c-head paper paper-butter">
            <div className="c-bar">
              <a className="c-home" href="/" aria-label="Make Your Mind Up, home">
                <Wordmark width={305} height={34} on="colour" />
              </a>
              <span className="c-when">
                <span className="lg"><span>{stamp}</span> <span>{current ? 'Morning edition' : dated ? 'Archive' : 'Latest available'}</span></span>
                <span className="sm">{dayLabel(snapshot.edition_date, true)}</span>
              </span>
              <nav className="c-nav" aria-label="This edition">
                {/* The reader's industry, as a word to press: the real picker lies over the word, so it opens the
                    device's own list and works from the keyboard. */}
                <label className="c-for">
                  <span className="sr">Prioritise</span>
                  <span className="c-for-now nb-link" aria-hidden="true">{desk === 'all' ? 'All industries' : snapshot.subsectors.find((r) => r.key === desk)?.label}</span>
                  <select value={desk} onChange={(e) => select(e.target.value as Desk)} aria-label="Prioritise an industry">
                    <option value="all">All industries</option>
                    {snapshot.subsectors.map((r) => (
                      <option key={r.key} value={r.key}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                </label>
                <GlanceButton className="c-glance" />
                <a className="c-sub nb-link" href="#subscribe" aria-haspopup="dialog" onClick={e => { e.preventDefault(); show() }}>
                  {SITE.brainFood.short}
                </a>
              </nav>
            </div>
          </header>
          <main className="c-wrap" id="today">
            {!current && <IssueLinks date={snapshot.edition_date} dated={dated} next={next} />}
            <Opener three={three} current={current} snapshot={snapshot} signup={!dated} />
            <DeskNote room={cut.room} />
            {/* A picture follows each story, so the page never runs on as words alone. */}
            {three.map((s, i) => (
              <Fragment key={s.item.id}>
                <Three story={s} n={i + 1} snapshot={snapshot} dated={!isFixture && !archive}
                  whyIn={cut.room && s.item.subsector === desk ? cut.whyIn : 'across the creative industries'} />
                <Between i={i} place="desk" pictures={pictures} rooms={snapshot.subsectors} />
              </Fragment>
            ))}
            <WeekCards current={current} snapshot={snapshot} desk={desk} variant="desk" />
            {desk === 'all' && <BigMoves snapshot={snapshot} variant="desk" />}
            <PieceSheet pieces={pieces.length > 1 ? pieces.filter((p) => p.link !== own?.piece.link).slice(0, 3) : []} voices={snapshot.piece_voices} place="desk" />
            <NumberSheet numbers={pictures.numbers} place="desk" />
            {/* The closing sheet: Brain Food by name to the full measure, the one-step form, then everything else the
                edition leads to as ruled rows, and the publication's lines. */}
            <div className="c-end paper paper-butter">
              <section className="c-done" id="subscribe" aria-labelledby="doneH">
                <h2 id="doneH"><Bill text={SITE.brainFood.name} set={BILL.closing} /></h2>
                <div className="c-done-in">
                  <div>
                    <p>
                      Get {sending ? SITE.brainFood.end : SITE.brainFood.endWaiting}
                    </p>
                    <MembersLine />
                  </div>
                  <SubscribeForm />
                </div>
              </section>
              {archive && remaining.length > 0 && (
                <section aria-labelledby="more-stories" className="c-rest">
                  <h2 id="more-stories">More from this edition</h2>
                  <StoryList pictures anchors dated={!isFixture} stories={remaining.map((item) => ({ date: snapshot.edition_date, item }))} />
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
              <footer className="c-foot">
                <EditionLinks date={isFixture ? undefined : snapshot.edition_date} />
                <p>Summaries are written by machine and checked against the linked sources. Some images are illustrations.</p>
                <nav aria-label="Publication">
                  <a href="/members">Members</a> <a href="/terms">Terms</a> <a href="/privacy">Privacy</a>
                </nav>
                {/* The picture Krish approved closes the home page on the mark at full width. It is the second mark on
                    this one page only, so it is drawn as decoration and every other page keeps to one. */}
                {!dated && <img className="c-mark" src="/hub/wordmark-on-colour.svg" alt="" aria-hidden="true" width={799} height={89} loading="lazy" />}
              </footer>
            </div>
          </main>
        </>
      )}
    </div>
    </>
  )
}
