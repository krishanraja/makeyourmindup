'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { Piece, Snapshot } from '@/lib/hub'
import { editionPath } from '@/lib/desks'
import { openSubscribe } from './edition/Subscribe'
import { Pac } from './Pac'
import { useElastic } from './elastic'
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
  new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(d))
const weekday = (d: string) =>
  new Intl.DateTimeFormat('en-GB', { weekday: 'narrow', timeZone: 'UTC' }).format(new Date(d + 'T12:00:00Z'))

/** A day's move in words a layperson reads at once: "Up 0.1% today", never an index level. */
const move = (n: number | null | undefined) =>
  typeof n !== 'number' ? 'No change yet' : Math.abs(n) < 0.05 ? 'Flat today' : (n > 0 ? 'Up ' : 'Down ') + Math.abs(n).toFixed(1) + '% today'
/** A company's everyday name: "The Walt Disney Company" reads as "Walt Disney". */
const plain = (name: string) => name.replace(/^The /, '').replace(/,? (Inc\.?|Corporation|Company|Entertainment|Group Holdings|Holdings|Group|plc|Ltd)$/i, '')

/** The seven days up to the edition's date, oldest first. */
function week(end: string) {
  const out: string[] = []
  const t = Date.parse(end + 'T12:00:00Z')
  for (let i = 6; i >= 0; i--) out.push(new Date(t - i * 864e5).toISOString().slice(0, 10))
  return out
}

/** Days until the next Saturday edition of Brain Food, by the reader's clock (0 means it lands today). */
function untilSaturday() {
  const d = new Date().getDay()
  return (6 - d + 7) % 7
}

export function Glance({ snapshot, piece, days, isFixture }: { snapshot: Snapshot; piece?: Piece; days: string[]; isFixture: boolean }) {
  const [open, setOpen] = useState(false)
  const [theme, setTheme] = useState<Theme>('auto')
  const [saturday, setSaturday] = useState<number | null>(null)
  const panel = useRef<HTMLDivElement>(null)
  const opener = useRef<Element | null>(null)

  useEffect(() => {
    try {
      const t = localStorage.getItem(KEY)
      if (t === 'light' || t === 'dark') setTheme(t)
    } catch {}
    setSaturday(untilSaturday())
    const show = () => {
      opener.current = document.activeElement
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
  useEffect(() => {
    dispatchEvent(new CustomEvent(GLANCE_STATE, { detail: open }))
    if (!open) return
    const key = (e: KeyboardEvent) => e.key === 'Escape' && close()
    document.addEventListener('keydown', key)
    panel.current?.querySelector<HTMLElement>('[data-first]')?.focus({ preventScroll: true })
    return () => {
      document.removeEventListener('keydown', key)
      ;(opener.current as HTMLElement | null)?.focus?.({ preventScroll: true })
    }
  }, [open, close])

  const filed = new Set(days)
  const idx = snapshot.ticker.index
  const movers = Object.entries(snapshot.ticker.stocks)
    .filter(([, s]) => typeof s.day_pct === 'number')
    .sort((a, b) => (b[1].day_pct as number) - (a[1].day_pct as number))
  const up = movers[0],
    down = movers.at(-1)
  const questions = snapshot.items.filter((i) => i.question).length
  const weekCount = week(snapshot.edition_date).filter((d) => filed.has(d)).length

  return (
    <>
      <div className={'g-scrim' + (open ? ' on' : '')} onClick={close} aria-hidden="true" />
      <div ref={panel} id="glance" className={'g-panel' + (open ? ' on' : '')} role="dialog" aria-modal="true" aria-label="At a glance" aria-hidden={!open}>
        <div className="g-in">
          <div className="g-head">
            <span className="g-k">At a glance</span>
            <div className="g-seg" role="radiogroup" aria-label="Appearance">
              {(['auto', 'light', 'dark'] as Theme[]).map((t) => (
                <button key={t} type="button" role="radio" aria-checked={theme === t} tabIndex={open ? 0 : -1} onClick={() => pick(t)}>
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
              <h3>Today</h3>
              <p className="g-big">{snapshot.items.length} stories</p>
              <p className="g-sm">{questions === snapshot.items.length ? 'Each with a question to sit with' : questions + ' with a question to sit with'}</p>
              <button className="g-go" type="button" tabIndex={open ? 0 : -1} data-first onClick={() => { close(); scrollTo({ top: 0, behavior: 'smooth' }) }}>Start reading</button>
            </section>

            <section className="g-tile g-bf" style={{ ['--i' as string]: 1 }}>
              <h3><Pac /> Brain Food: Weekly Digest</h3>
              <p className="g-big">{saturday === null ? 'Saturday' : saturday === 0 ? 'Out today' : saturday === 1 ? 'Out tomorrow' : 'Out in ' + saturday + ' days'}</p>
              <p className="g-sm">The week's best stories in one free email, every Saturday.</p>
              <button className="g-go" type="button" tabIndex={open ? 0 : -1} onClick={() => { close(); openSubscribe() }}>Get it</button>
            </section>

            {piece && (
              <a className="g-tile g-piece" href={piece.link} style={{ ['--i' as string]: 2 }} tabIndex={open ? 0 : -1}>
                <h3>Latest piece</h3>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={piece.image || '/hub/studio.jpg'} alt="" loading="lazy" onError={(e) => { if (!e.currentTarget.src.endsWith('/hub/studio.jpg')) e.currentTarget.src = '/hub/studio.jpg' }} />
                <p className="g-title">{piece.title}</p>
                <p className="g-sm">{piece.series ? piece.series + ' · ' : ''}{short(piece.date)}</p>
              </a>
            )}

            <section className="g-tile g-week" style={{ ['--i' as string]: 3 }}>
              <h3>This week <a className="g-all" href="/editions" tabIndex={open ? 0 : -1}>Archive</a></h3>
              <ol className="g-days">
                {week(snapshot.edition_date).map((d) => (
                  <li key={d}>
                    {filed.has(d) && !isFixture ? (
                      <a href={editionPath(d)} tabIndex={open ? 0 : -1} aria-label={'Edition of ' + short(d)}><b>{weekday(d)}</b><i className="on" /></a>
                    ) : (
                      <span aria-label={short(d) + ', no edition'}><b>{weekday(d)}</b><i /></span>
                    )}
                  </li>
                ))}
              </ol>
              <p className="g-sm">{weekCount === 1 ? 'One edition' : weekCount + ' editions'} published this week. Tap a day to read it.</p>
            </section>

            <a className="g-tile g-market" href="/creative-24" style={{ ['--i' as string]: 4 }} tabIndex={open ? 0 : -1}>
              <h3>Creative business shares</h3>
              <p className="g-big">{move(idx.day_pct)}</p>
              <p className="g-sm">
                Share prices of 24 big creative companies, such as Disney, Netflix and Spotify, on average.
                {up && down && (up[1].day_pct as number) > 0 && (down[1].day_pct as number) < 0 ? <> {plain(up[1].name)} rose most, {plain(down[1].name)} fell most.</> : null}
              </p>
            </a>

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
    <button type="button" className={'g-handle ' + className} aria-controls="glance" aria-expanded={open} onClick={openGlance}>
      <span className="g-handle-t">{label}</span>
      <svg viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1.5l5 5 5-5" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" /></svg>
    </button>
  )
}
