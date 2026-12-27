'use client'

import React, { useMemo, useState } from 'react'
import { fullDate } from '@/lib/desks'
import type { Desk, Sector } from '@/lib/hub'
import { busiest, calendar, inWords, namedIn, uncounted, type Headline, type Headlines } from '@/lib/pictures'
import { Logo } from './Logo'

type Words = { all: string; pick: string; said: string; saidRoom: string; daily: string; busiest: string; gap: string; none: string; newest: string; from: string }
type Props = { data: Headlines; rooms: { key: Sector; label: string }[]; words: Words; /** One industry only, on its own page. */ only?: Sector; most?: number }
const short = (day: string) => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(day))

/** Who the AI headlines name: names ranked by how many headlines hold them, and for the one a reader presses, its days
 *  and the headlines themselves. A name's details sit in its own row, so on a phone they open under the finger and with
 *  a keyboard they come next; where there is room they stand beside the list. */
export function HeadlineChart({ data, rooms, words, only, most = 10 }: Props) {
  const [room, setRoom] = useState<Desk>(only ?? 'all'), [picked, setPicked] = useState<string | null>(null)
  const rows = useMemo(() => namedIn(data, room, most), [data, room, most]), top = rows[0]?.n ?? 1
  const open = rows.find(r => r.key === picked) ?? rows[0], label = inWords(rooms.find(r => r.key === room)?.label ?? '')
  return <div className="hl">
    {!only && <div className="pi-chips" role="group" aria-label={words.pick}>
      {[{ key: 'all' as Desk, label: words.all }, ...rooms].map(r => <button key={r.key} type="button" aria-pressed={room === r.key} onClick={() => { setRoom(r.key); setPicked(null) }}>{r.label}</button>)}
    </div>}
    <ol className="hl-list" data-long={rows.length > 16 || undefined} style={{ '--rows': rows.length } as React.CSSProperties}>
      {rows.map((r, i) => <li key={r.key} className={r === open ? 'on' : undefined}>
        <button type="button" className="hl-row" aria-expanded={r === open} onClick={() => setPicked(r.key)} style={{ gridRow: i + 1 }}>
          <Logo of={r.key} name={r.name} />
          <span className="hl-name">{r.name}</span>
          <span className="hl-track"><i style={{ width: Math.max(1.5, r.n / top * 100) + '%' }} /></span>
          <b>{r.n}</b>
        </button>
        {r === open && <div className="hl-open">
          <p className="hl-big"><b>{r.n}</b> <span>{room === 'all' ? words.said.replace('{name}', r.name) : words.saidRoom.replace('{name}', r.name).replace('{room}', label)}</span></p>
          {room === 'all' && <Days daily={r.daily} days={data.days} words={words} />}
          <Said name={r} days={data.days} room={room} words={words} />
        </div>}
      </li>)}
    </ol>
  </div>
}

export function Days({ daily, days, words }: { daily: number[]; days: string[]; words: Pick<Words, 'daily' | 'busiest' | 'gap' | 'none'> }) {
  const [over, setOver] = useState<number | null>(null)
  const all = useMemo(() => calendar(days), [days]), of = useMemo(() => all.map((d): number | null => daily[days.indexOf(d)] ?? null), [all, daily, days])
  // A day nothing was counted on is not a day with no headlines, so it is drawn as a gap and never as nought.
  const gap = useMemo(() => uncounted(days), [days]), top = Math.max(...of.map(n => n ?? 0)), peak = of.indexOf(top), at = over ?? peak
  const place = (e: { currentTarget: HTMLElement; clientX: number }) => {
    const box = e.currentTarget.getBoundingClientRect()
    setOver(Math.min(all.length - 1, Math.max(0, Math.floor((e.clientX - box.left) / box.width * all.length))))
  }
  return <figure className="hl-days">
    <figcaption>{words.daily}</figcaption>
    <p className="hl-at" aria-hidden="true"><b>{of[at] ?? '–'}</b> {of[at] === null && words.none + ', '}{over === null && words.busiest + ', '}{short(all[at])}</p>
    <div className="hl-bars" aria-hidden="true" onPointerMove={place} onPointerDown={place} onPointerLeave={() => setOver(null)}>
      {of.map((n, i) => <i key={all[i]} className={n === null ? 'none' : i === at ? 'on' : undefined} style={{ height: n === null ? '100%' : n ? Math.max(3, n / top * 100) + '%' : 0 }} />)}
    </div>
    <p className="hl-ends" aria-hidden="true"><span>{short(all[0])}</span><span>{short(all[all.length - 1])}</span></p>
    <p className="sr">{words.busiest}: {fullDate(all[peak])}, {top}.</p>
    {gap && <p className="hl-gap">{words.gap.replace('{days}', gap)}</p>}
  </figure>
}

function Said({ name, days, room, words }: { name: { daily: number[]; headlines: Headline[] }; days: string[]; room: Desk; words: Words }) {
  const peak = busiest(name, days), here = room === 'all' ? name.headlines : name.headlines.filter(h => h.room === room)
  const first = room === 'all' ? peak.headlines.slice(0, 2) : [], then = here.filter(h => !first.includes(h)).slice(0, first.length ? 1 : 4)
  const list = (of: Headline[]) => <ul>{of.map(h => <li key={h.url + h.title}><a href={h.url} rel="noopener">{h.title}</a> <span>{h.outlet}, {short(h.day)}</span></li>)}</ul>
  return <div className="hl-said">
    {first.length > 0 && <><h3>{words.busiest}</h3>{list(first)}</>}
    {then.length > 0 && <><h3>{first.length ? words.newest : words.from}</h3>{list(then)}</>}
  </div>
}
