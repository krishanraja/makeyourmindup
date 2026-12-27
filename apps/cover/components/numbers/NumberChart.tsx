'use client'

import React, { useId, useMemo, useRef, useState } from 'react'
import { fullDate } from '@/lib/desks'
import { along, nearest, scale, tick, written, type Unit } from '@/lib/number-format'
import { useMounted } from '../useMounted'

// A number over time. The two figures on top are the key to the two lines, so no label is ever squeezed in beside
// them, and the lines are told apart by shape, one solid and one hollow, never by colour. Every date can be read three
// ways: over the chart, with the slider by thumb or by arrow keys, and in the table under it. A thumb that lands on the
// chart to scroll the page changes nothing: the browser cancels the touch, and the date goes back to where it was. The chart is
// drawn on the server at the newest date, so it is whole before any script arrives, and without one.
type Props = { days: string[]; lines: { label: string; values: number[] }[]; unit: Unit; /** The date is the first of a week. */ week: boolean; hint: string; /** What the chart shows, for a reader who cannot see it. */ name: string; /** What an index is out of, said beside every figure. */ of?: string }
const month = (day: string) => new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(day))

export function NumberChart({ days, lines, unit, week, hint, name, of }: Props) {
  const id = useId(), ready = useMounted(), last = days.length - 1
  const [at, setAt] = useState(last), [over, setOver] = useState<number | null>(null), before = useRef(last)
  const { places, ticks, top, paths } = useMemo(() => {
    const places = along(days), ticks = scale(Math.max(...lines.flatMap(l => l.values), unit === 'index' ? 100 : 0)), top = ticks[ticks.length - 1]
    return { places, ticks, top, paths: lines.map(l => l.values.map((v, i) => (places[i] * 100).toFixed(2) + ',' + (100 - v / top * 100).toFixed(2)).join(' ')) }
  }, [days, lines, unit])
  const shown = over ?? at, date = (i: number) => (week ? 'Week of ' : '') + fullDate(days[i])
  const long = ticks.map(t => tick(t, unit)).reduce((a, b) => b.length > a.length ? b : a)
  // The slider moves by weeks. Where a date was missed, the nearest one in the direction of travel is taken, so an
  // arrow key never sticks.
  const weeks = days.map(d => Math.round((Date.parse(d) - Date.parse(days[0])) / 604_800_000))
  const slide = (to: number) => setAt(from => {
    const near = nearest(weeks, to)
    return near === from && to !== weeks[from] ? Math.min(last, Math.max(0, from + Math.sign(to - weeks[from]))) : near
  })
  const point = (e: { currentTarget: HTMLElement; clientX: number }) => {
    const box = e.currentTarget.getBoundingClientRect()
    return nearest(places, (e.clientX - box.left) / box.width)
  }
  return <figure className="nu-chart" aria-labelledby={id}>
    <figcaption id={id} className="sr">{name}</figcaption>
    <div className="nu-now">
      <p className="nu-date">{date(shown)}</p>
      {lines.map((l, i) => <p key={l.label}><b>{written(l.values[shown], unit)}</b> <span><i className={'nu-key nu-key-' + i} aria-hidden="true" /> {l.label}</span></p>)}
      {of && <p className="nu-of">{of}</p>}
    </div>
    <div className="nu-plot" aria-hidden="true">
      <div className="nu-side"><span>{long}</span>{ticks.map(t => <span key={t} style={{ bottom: t / top * 100 + '%' }}>{tick(t, unit)}</span>)}</div>
      <div className="nu-field" onPointerMove={e => e.pointerType === 'mouse' ? setOver(point(e)) : setAt(point(e))} onClick={e => setAt(point(e))}
        onPointerDown={() => { before.current = at }} onPointerCancel={() => setAt(before.current)} onPointerLeave={() => setOver(null)}>
        {ticks.map(t => <i key={t} className={unit === 'index' && t === 100 ? 'nu-line nu-hundred' : 'nu-line'} style={{ bottom: t / top * 100 + '%' }} />)}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          {paths.map((p, i) => <g key={i} className={'nu-path-' + i}><polyline points={p} />{i > 0 && <polyline className="nu-hollow" points={p} />}</g>)}
        </svg>
        <i className="nu-at" style={{ left: places[shown] * 100 + '%' }} />
        {lines.map((l, i) => <i key={l.label} className={'nu-dot nu-dot-' + i} style={{ left: places[shown] * 100 + '%', bottom: l.values[shown] / top * 100 + '%' }} />)}
      </div>
      <p className="nu-months"><span>{month(days[0])}</span><span>{month(days[last])}</span></p>
    </div>
    <div className="nu-slide" data-ready={ready || undefined}>
      <label htmlFor={id + '-slide'}>{hint}</label>
      <input id={id + '-slide'} type="range" min={0} max={weeks[last]} step={1} value={weeks[at]} onChange={e => slide(Number(e.target.value))}
        aria-valuetext={date(at) + ': ' + lines.map(l => (lines.length > 1 ? l.label + ' ' : '') + written(l.values[at], unit)).join(', ') + (of ? ', ' + of : '')} />
    </div>
  </figure>
}
