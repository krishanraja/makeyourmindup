'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { Desk, Piece, Snapshot } from '@/lib/hub'
import { editionPath } from '@/lib/desks'
import { useDialog } from './useDialog'
import { offer } from '@/lib/brain-food'
import { useSubscription } from './edition/Subscribe'
import { SafeImage } from './edition/SafeImage'
import { DEFAULT_IMAGE } from '@/lib/room-images'
import { Pac } from './Pac'
import { SITE } from '@/lib/content'
import { useElastic, useScrollLock } from './elastic'
import './glance.css'

/** At a glance (Krish, 2 Dec 2026: "a minimalist stunning panel at the top which slides out a useful set of at-a-glance
 *  utilities that someone can dive deeper if they want"). It drops from the top on the side drawer's spring, turned to
 *  fall instead of slide (ui-inspo, side drawer.txt), and its rows wipe in one after another (animated sidebar.txt).
 *  Every figure in it is read from the published edition; nothing here is made up or estimated. */
export const OPEN_GLANCE = 'mymu:glance'
export const openGlance = () => window.dispatchEvent(new Event(OPEN_GLANCE))
const GLANCE_STATE = 'mymu:glance-state'

type Theme = 'auto' | 'light' | 'dark'
const KEY = 'mymu-theme'

function applyTheme(choice: Theme) {
  const t = choice === 'auto' ? (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark') : choice
  document.documentElement.dataset.theme = t
}

const short = (d: string) =>
  new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'Europe/London' }).format(new Date(d))
const weekday = (d: string) =>
  new Intl.DateTimeFormat('en-GB', { weekday: 'narrow', timeZone: 'UTC' }).format(new Date(d + 'T12:00:00Z'))

/** The seven days up to the edition's date, oldest first. */
function week(end: string) {
  const out: string[] = []
  const t = Date.parse(end + 'T12:00:00Z')
  for (let i = 6; i >= 0; i--) out.push(new Date(t - i * 864e5).toISOString().slice(0, 10))
  return out
}

export function Glance({ current, snapshot, piece, days, isFixture, desk = 'all' }: { current: boolean; snapshot: Snapshot; piece?: Piece; days: string[]; isFixture: boolean; desk?: Desk }) {
  const [open, setOpen] = useState(false)
  const [theme, setTheme] = useState<Theme>('auto')
  const { sending, show: subscribe } = useSubscription()
  const copy = offer(sending)
  const panel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    try {
      const t = localStorage.getItem(KEY)
      if (t === 'light' || t === 'dark') setTheme(t)
    } catch {}
    const show = () => {
      setOpen((o) => !o)
    }
    addEventListener(OPEN_GLANCE, show)
    return () => removeEventListener(OPEN_GLANCE, show)
  }, [])

  // Auto follows the device while the page is open.
  useEffect(() => {
    if (theme !== 'auto') return
    const mq = matchMedia('(prefers-color-scheme: light)')
    const on = () => applyTheme('auto')
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [theme])

  const pick = (t: Theme) => {
    setTheme(t)
    try {
      if (t === 'auto') localStorage.removeItem(KEY)
      else localStorage.setItem(KEY, t)
    } catch {}
    applyTheme(t)
  }

  const close = useCallback(() => setOpen(false), [])
  useElastic(panel, { edge: 'top', open, onDismiss: close, scroller: () => panel.current })
  useScrollLock(open)
  useEffect(() => {
    dispatchEvent(new CustomEvent(GLANCE_STATE, { detail: open }))
  }, [open])
  useDialog(panel, open, close, '.g-handle')

  const filed = new Set(days)
  // What this week means for you, for the industry the reader chose, or the first card on the whole edition; none when
  // the cards below have none to show, so the line always leads somewhere.
  const mine = desk === 'all' ? snapshot.week_cards[0] : snapshot.week_cards.find((c) => c.subsector === desk)
  const mineLabel = mine ? snapshot.subsectors.find((r) => r.key === mine.subsector)?.label || '' : ''
  function jump(selector: string) {
    close()
    // Wait for the panel to release focus and scroll. Keyboard reading
    // continues at the destination on the visible layout.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const target = Array.from(document.querySelectorAll<HTMLElement>(selector)).find(el => el.getClientRects().length)
      target?.focus({ preventScroll: true })
      const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
      target?.scrollIntoView({ behavior, block: 'start' })
    }))
  }
  const questions = snapshot.items.filter((i) => i.question).length
  const weekCount = week(snapshot.edition_date).filter((d) => filed.has(d)).length

  return (
    <>
      <div data-scrim className={'g-scrim' + (open ? ' on' : '')} onClick={close} aria-hidden="true" />
      <div ref={panel} id="glance" className={'g-panel' + (open ? ' on' : '')} role="dialog" aria-modal="true" aria-label="At a glance" aria-hidden={!open}>
        <div className="g-in">
          <div className="g-head">
            <span className="g-k">At a glance</span>
            <div className="g-seg" role="radiogroup" aria-label="Appearance" onKeyDown={e => {
              const step = ['ArrowRight', 'ArrowDown'].includes(e.key) ? 1 : ['ArrowLeft', 'ArrowUp'].includes(e.key) ? -1 : 0
              if (!step && e.key !== 'Home' && e.key !== 'End') return
              e.preventDefault()
              const choices = Array.from(e.currentTarget.querySelectorAll('button'))
              const index = (choices.indexOf(e.target as HTMLButtonElement) + step + choices.length) % choices.length
              const next = e.key === 'Home' ? choices[0] : e.key === 'End' ? choices[choices.length - 1] : choices[index]
              next.focus()
              next.click()
            }}>
              {(['auto', 'light', 'dark'] as Theme[]).map((t) => (
                <button key={t} type="button" role="radio" aria-checked={theme === t} tabIndex={open && theme === t ? 0 : -1} onClick={() => pick(t)}>
                  {t === 'auto' ? 'Auto' : t === 'light' ? 'Light' : 'Dark'}
                </button>
              ))}
              <i className="g-thumb" style={{ ['--p' as string]: theme === 'auto' ? 0 : theme === 'light' ? 1 : 2 }} aria-hidden="true" />
            </div>
            <button className="g-x" type="button" onClick={close} aria-label="Close" tabIndex={open ? 0 : -1}>
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.6" fill="none" /></svg>
            </button>
          </div>

          <div className="g-grid">
            <section className="g-tile g-today" style={{ ['--i' as string]: 0 }}>
              <h3>{current ? 'Today' : short(snapshot.edition_date)}</h3>
              <p className="g-big">{snapshot.items.length === 1 ? 'One story' : snapshot.items.length + ' stories'}</p>
              <p className="g-sm">{questions === 0 ? 'Read the original sources' : questions === snapshot.items.length ? 'With a question for every story' : questions + ' with a question to think about'}</p>
              <button className="g-go" type="button" tabIndex={open ? 0 : -1} data-first onClick={() => jump('.k-tcard, .c-story')}>Start reading</button>
            </section>

            <section className="g-tile g-bf" style={{ ['--i' as string]: 1 }}>
              <h3><Pac /> {SITE.brainFood.name}</h3>
              <p className="g-big">{copy.when}</p>
              <p className="g-sm">{copy.glance}</p>
              <button className="g-go" type="button" tabIndex={open ? 0 : -1} onClick={() => { close(); requestAnimationFrame(subscribe) }}>Subscribe</button>
            </section>

            {piece && (
              <a className="g-tile g-piece" href={piece.link} style={{ ['--i' as string]: 2 }} tabIndex={open ? 0 : -1}>
                <h3>{current ? 'Latest piece' : 'From this edition'}</h3>
                <SafeImage key={piece.image || DEFAULT_IMAGE} src={piece.image || DEFAULT_IMAGE}
                  width={640} height={400} style={{ height: 'auto' }} sizes="(max-width: 760px) 96px, 320px"
                  alt="" loading="lazy" unoptimized />
                <p className="g-title">{piece.title}</p>
                <p className="g-sm">{short(piece.date)}</p>
              </a>
            )}

            <section className="g-tile g-week" style={{ ['--i' as string]: 3 }}>
              <h3>{current ? 'Past seven days' : 'Week to ' + short(snapshot.edition_date)} <a className="g-all" href="/editions" tabIndex={open ? 0 : -1}>Archive</a></h3>
              <ol className="g-days">
                {week(snapshot.edition_date).map((d) => (
                  <li key={d}>
                    {filed.has(d) && !isFixture ? (
                      <a href={editionPath(d)} tabIndex={open ? 0 : -1} aria-label={'Edition of ' + short(d)}><b>{weekday(d)}</b><i className="on" /></a>
                    ) : (
                      <span aria-label={short(d) + ', no edition listed'}><b>{weekday(d)}</b><i /></span>
                    )}
                  </li>
                ))}
              </ol>
              <p className="g-sm">{weekCount ? (weekCount === 1 ? 'One edition' : weekCount + ' editions') + ' in seven days. Choose a date to read.' : 'The archive has no verified dates for this week.'}</p>
            </section>

            {mine && (
              <a className="g-tile g-mean" href="#" style={{ ['--i' as string]: 4 }} tabIndex={open ? 0 : -1}
                onClick={(e) => { e.preventDefault(); jump('.wk:not(.bm) .wk-h') }}>
                <h3>{current ? 'What this week means for you' : 'What the week meant for you'}{mineLabel && <span className="g-ind">{mineLabel}</span>}</h3>
                <p className="g-you">{mine.you}</p>
              </a>
            )}
          </div>
          <div className="g-grab" aria-hidden="true"><i /></div>
        </div>
      </div>
    </>
  )
}

/** The handle that opens the panel: a small pill with a chevron that turns when the panel is open. */
export function GlanceButton({ className = '', label = 'Overview' }: { className?: string; label?: string }) {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const t = (e: Event) => setOpen(!!(e as CustomEvent<boolean>).detail)
    addEventListener(GLANCE_STATE, t)
    return () => removeEventListener(GLANCE_STATE, t)
  }, [])
  return (
    <button type="button" className={'g-handle ' + className} aria-label={label} aria-haspopup="dialog" aria-controls="glance" aria-expanded={open} onClick={openGlance}>
      <span className="g-handle-t">{label}</span>
      <svg viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1.5l5 5 5-5" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" /></svg>
    </button>
  )
}
