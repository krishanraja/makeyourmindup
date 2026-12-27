'use client'

import React, { useEffect, useRef, useState } from 'react'
import { fullDate } from '@/lib/desks'
import { mostMoved, moved, type Share } from '@/lib/pictures'
import { Logo } from './Logo'

type Words = { month: string; stories: string; none: string; all: string; fewer: string }
const short = (day: string) => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(day))
/** On a phone the list opens on the ends of it: the most up and the most down. */
const ENDS = 5
/** On a desk it opens on the ones that moved most, each with room for its logo or its name. */
const WIDE = 16

/** How far one pin stands from the next, in hundredths of the height of the line's picture. */
const STEP = 15

/** How far each company's shares moved in a month: up over the line of logos, down under it. The one a reader presses is
 *  drawn out day by day, with the stories we covered pinned to the day each was published. */
export function ShareChart({ shares, words }: { shares: Share[]; words: Words }) {
  const [picked, setPicked] = useState(() => mostMoved(shares).key), [whole, setWhole] = useState(shares.length <= ENDS * 2)
  const out = useRef<HTMLDivElement>(null), pressed = useRef(false)
  // With every company shown the line can open past the foot of the screen, so the page goes to it.
  useEffect(() => {
    if (!pressed.current || !out.current) return
    pressed.current = false
    const { top, bottom } = out.current.getBoundingClientRect()
    if (top > innerHeight - 200 || bottom < 120) out.current.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }, [picked])
  const now = shares.find(s => s.key === picked) ?? shares[0], top = Math.max(...shares.map(s => Math.abs(s.month)))
  // The line of nought stands where the biggest rise and the biggest fall both have room, on one scale.
  const rise = Math.max(0, ...shares.map(s => s.month)), fall = Math.max(0, ...shares.map(s => -s.month))
  const wide = new Set([...shares].sort((a, b) => Math.abs(b.month) - Math.abs(a.month)).slice(0, WIDE).map(s => s.key)), rows = whole && shares.length > WIDE
  return <div className="sh">
    <ol className={'sh-row' + (rows ? '' : ' sh-cols')} style={{ '--n': wide.size, '--rise': rise / (rise + fall), '--reach': top / (rise + fall) } as React.CSSProperties} data-whole={whole || undefined}>
      {shares.map((s, i) => <li key={s.key} className={[i >= ENDS && i < shares.length - ENDS && 'mid', !wide.has(s.key) && 'less'].filter(Boolean).join(' ') || undefined}>
        <button type="button" aria-pressed={s === now} onClick={() => { pressed.current = s.key !== picked; setPicked(s.key) }} className={s.month < 0 ? 'fall' : 'rise'} style={{ '--v': Math.abs(s.month) / top } as React.CSSProperties}>
          <Logo of={s.key} name={s.name} /><span className="sh-name">{s.name}</span>
          <span className="sh-bar" aria-hidden="true"><i /></span><b>{moved(s.month)}</b>
        </button>
      </li>)}
    </ol>
    {shares.length > ENDS * 2 && <button type="button" className={'sh-all' + (shares.length > WIDE ? '' : ' few')} aria-expanded={whole} onClick={() => setWhole(!whole)}>{whole ? words.fewer : words.all.replace('{of}', String(shares.length))}</button>}
    <p className="sr" role="status">{now.name}: {moved(now.month)} {words.month}</p>
    <div className="sh-out" ref={out}><Line key={now.key} share={now} words={words} /></div>
  </div>
}

function Line({ share: s, words }: { share: Share; words: Words }) {
  const [over, setOver] = useState<number | null>(null)
  const low = Math.min(...s.line), high = Math.max(...s.line), first = Date.parse(s.days[0]), span = Date.parse(s.days[s.days.length - 1]) - first || 1
  const x = (day: string) => (Date.parse(day) - first) / span * 100, y = (v: number) => 100 - (v - low) / (high - low || 1) * 100
  const points = s.line.map((v, i) => x(s.days[i]).toFixed(2) + ',' + y(v).toFixed(2)), change = (v: number) => (v / s.line[0] - 1) * 100
  const near = (day: string) => s.days.reduce((b, d, i) => Math.abs(Date.parse(d) - Date.parse(day)) < Math.abs(Date.parse(s.days[b]) - Date.parse(day)) ? i : b, 0)
  const place = (e: { currentTarget: HTMLElement; clientX: number }) => {
    const box = e.currentTarget.getBoundingClientRect(), at = (e.clientX - box.left) / box.width * 100
    setOver(s.days.reduce((b, d, i) => Math.abs(x(d) - at) < Math.abs(x(s.days[b]) - at) ? i : b, 0))
  }
  const at = over ?? s.days.length - 1
  // Stories close together would hide one another, so each takes the nearest clear place over or under its own point.
  const pins = s.pins.reduce<{ left: number; top: number; step: number }[]>((all, p) => {
    const left = Math.min(100, x(p.day)), top = y(s.line[near(p.day)]), clear = (step: number) => all.every(a => Math.abs(a.left - left) >= 14 || Math.abs(a.top + a.step * STEP - top - step * STEP) >= STEP * 0.9)
    return [...all, { left, top, step: [0, -1, 1, -2, 2, -3, 3].find(n => (!n || (top + n * STEP > 0 && top + n * STEP < 100)) && clear(n)) ?? 0 }]
  }, [])
  return <div className={'sh-open ' + (s.month < 0 ? 'fall' : 'rise')}>
    <div className="sh-say"><p className="sh-who">{s.name}</p><p className="sh-big"><b>{moved(s.month)}</b> <span>{words.month}</span></p></div>
    <figure className="sh-line">
      <figcaption className="sr">{s.name}: {moved(s.month)} {words.month}, {fullDate(s.days[0])} to {fullDate(s.days[s.days.length - 1])}.</figcaption>
      <div className="sh-plot" aria-hidden="true" onPointerMove={place} onPointerDown={place} onPointerLeave={() => setOver(null)}>
        <i className="sh-nought" style={{ top: y(s.line[0]) + '%' }} />
        {/* The side holds the top, the start and the bottom, and drops one that would sit on another. */}
        <span className="sh-side" style={{ top: y(s.line[0]) + '%' }}>0%</span>
        {y(s.line[0]) > 14 && <span className="sh-side" style={{ top: 0 }}>{moved(change(high))}</span>}
        {y(s.line[0]) < 86 && <span className="sh-side" style={{ top: '100%' }}>{moved(change(low))}</span>}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none"><polygon points={'0,100 ' + points.join(' ') + ' 100,100'} /><polyline points={points.join(' ')} /></svg>
        {s.pins.map((p, i) => <i key={p.href} className={'sh-pin' + (pins[i].step > 0 ? ' under' : pins[i].step < 0 ? ' over' : '')} style={{ left: pins[i].left + '%', top: pins[i].top + '%', '--step': pins[i].step, '--far': Math.abs(pins[i].step) } as React.CSSProperties}>{i + 1}</i>)}
        {over !== null && <><i className="sh-at" style={{ left: x(s.days[at]) + '%' }} /><span className="sh-tip" style={{ left: Math.min(88, Math.max(12, x(s.days[at]))) + '%' }}>{short(s.days[at])} <b>{moved(change(s.line[at]))}</b></span></>}
      </div>
      <p className="sh-ends" aria-hidden="true"><span>{short(s.days[0])}</span><span>{short(s.days[s.days.length - 1])}</span></p>
    </figure>
    <div className="sh-told"><h3>{words.stories}</h3>
      {s.pins.length ? <ol>{s.pins.map(p => <li key={p.href}><a href={p.href}>{p.headline}</a> <span>{short(p.day)}</span></li>)}</ol> : <p>{words.none}</p>}
    </div>
  </div>
}
