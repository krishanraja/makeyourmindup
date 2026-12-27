import React from 'react'
import { fullDate } from '@/lib/desks'
import type { Room, Sector } from '@/lib/hub'
import type { Measured } from '@/lib/numbers'
import { COPY, HEADLINES_PATH, SHARES_PATH, TOOLS_PATH, inWords, namedIn, sharesTitle, uncounted, type Headlines, type Job, type Shares, type Tool } from '@/lib/pictures'
import { Days, HeadlineChart } from './HeadlineChart'
import { Sheet, type Place } from './Sheet'
import { ShareChart } from './ShareChart'
import { ToolBill } from './ToolBill'

/** What the front page and the industry pages draw. Anything that could not be read is null, and its sheet is left out. */
export type PictureData = { headlines: Headlines | null; tools: Tool[] | null; shares: Shares | null; numbers: Measured[] }
type At = { place: Place; /** A link to the picture's own page, where it is not already on it. */ more?: boolean }
const put = (line: string, values: Record<string, string>) => line.replace(/\{(\w+)\}/g, (whole, key: string) => values[key] ?? whole)
const noYear = (day: string) => fullDate(day).replace(/ \d{4}$/, '')

export function HeadlineSheet({ data, rooms, only, place, more, most }: At & { data: Headlines | null; rooms: Pick<Room, 'key' | 'label'>[]; only?: Sector; most?: number }) {
  const c = COPY.headlines, [a, b] = data ? namedIn(data, only ?? 'all', 2) : []
  if (!data || !a || !b || (only && namedIn(data, only, 9).length < 4)) return null
  const span = { from: noYear(data.days[0]), to: noYear(data.days[data.days.length - 1]), read: data.read.toLocaleString('en-GB'), room: inWords(rooms.find(r => r.key === only)?.label ?? '') }, gap = only ? uncounted(data.days) : ''
  return <Sheet id="pi-headlines" kind="headlines" paper="cream" place={place} dek={put(only ? c.dekRoom : c.dek, span)} note={c.note + (gap && ' ' + put(c.gap, { days: gap }))} more={more ? { href: HEADLINES_PATH, text: c.more } : undefined}
    label={c.pageTitle} title={place === 'page' && !only && !more ? undefined : only ? c.titleRoom : a.n > b.n ? put(c.title, { first: a.name, second: b.name }) : put(c.titleOne, { first: a.name })}>
    <HeadlineChart data={data} rooms={rooms.map(({ key, label }) => ({ key, label }))} words={c} only={only} most={most} />
  </Sheet>
}

/** One company's page: how many AI headlines named it, and on which days. */
export function NameSheet({ data, slug }: { data: Headlines | null; slug: string }) {
  const n = data?.names.find(n => n.key === slug), c = COPY.headlines
  if (!data || !n || n.total < 5) return null
  return <Sheet id="pi-one" kind="one" paper="cream" place="page" label={c.pageTitle} more={{ href: HEADLINES_PATH, text: c.more }}>
    <div className="one"><p className="hl-big"><b>{n.total}</b> <span>{put(c.one, { name: n.name, from: noYear(data.days[0]), to: noYear(data.days[data.days.length - 1]) })}</span></p>
      <Days daily={n.daily} days={data.days} words={{ ...c, daily: c.dailyOne }} /></div>
  </Sheet>
}

export function ToolSheet({ tools, first, place, more }: At & { tools: Tool[] | null; first?: Job }) {
  const c = COPY.tools
  if (!tools) return null
  return <Sheet id="pi-tools" kind="tools" paper="butter" place={place} label={c.pageTitle} title={place === 'page' && !more ? undefined : c.title} dek={c.dek}
    note={<>{c.note} {c.dollars} {c.missing}</>} more={more ? { href: TOOLS_PATH, text: c.more } : undefined}>
    <ToolBill tools={tools} words={c} first={first} />
  </Sheet>
}

export function ShareSheet({ shares, only, place, more }: At & { shares: Shares | null; only?: Sector }) {
  const c = COPY.shares, here = shares?.shares.filter(s => !only || s.room === only) ?? []
  if (!shares || here.length < 2) return null
  return <Sheet id="pi-shares" kind="shares" paper="ink" place={place} title={only ? c.titleRoom : sharesTitle(here)} dek={c.dek}
    note={put(c.note, { day: noYear(shares.asOf.slice(0, 10)) })} more={more ? { href: SHARES_PATH, text: c.more } : undefined}>
    <ShareChart shares={here} words={c} />
  </Sheet>
}
