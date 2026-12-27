import React, { type CSSProperties } from 'react'
import { Logo } from '@/components/pictures/Logo'
import { logoFile } from '@/lib/logos'
import { COPY, MAX_NEIGHBOURS, companyPath, fill, ring, rowsAround, type Company, type Neighbour } from '@/lib/companies'

const stories = (n: number) => n + (n === 1 ? ' story' : ' stories')
const thick = (shared: number) => 1.5 + shared * 2

/** The company in the middle and everyone it shares a story with around it. Each name is a plain link to that company's
 *  own map, where it is the one in the middle, so a reader follows the story by pressing names. The browser carries the
 *  pressed name across to its new place where it can (companies.css, view transitions); without that, or with reduced
 *  motion, it is an ordinary link.
 *
 *  On a phone the names are a grid either side of one trunk, so a row grows with a long name and no two can touch. On a
 *  wide screen they are a ring, joined by the drawn lines. The server places both; nothing moves when the page wakes. */
export function CompanyMap({ company }: { company: Company }) {
  const around = company.neighbours.slice(0, MAX_NEIGHBOURS)
  if (around.length < 2) return around.length
    ? <p className="co-with">{COPY.index.with} <a href={companyPath(around[0].slug)}>{around[0].name}</a></p> : null
  return <section className="co-net">
    <h2>{COPY.company.map}</h2>
    <p>{COPY.company.mapNote}{company.neighbours.length > around.length && ' ' + fill(COPY.company.mapMore, { shown: around.length })}</p>
    <NameMap label={COPY.company.map} middle={{ name: company.name, line: stories(company.stories.length), slug: company.slug }} around={around} />
  </section>
}

/** One thing in the middle and the names around it: a company here, and a reader on the page of their own answers. */
export function NameMap({ label, middle, around: all }: { label: string; middle: { name: string; line: string; slug?: string }; around: Neighbour[] }) {
  const around = all.slice(0, MAX_NEIGHBOURS), at = ring(around.length), rows = rowsAround(around.length)
  return <nav className="co-map" aria-label={label} style={{ '--tall': around.length < 3 ? '11rem' : around.length < 5 ? '21rem' : '30rem' } as CSSProperties}>
    <svg className="co-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      {around.map((n, i) => <line key={n.slug} x1={50} y1={50} x2={at[i].x} y2={at[i].y} strokeWidth={thick(n.shared)} vectorEffect="non-scaling-stroke" />)}
    </svg>
    <span className="co-node co-me" style={{ '--row': rows.middle, '--x': '50%', '--y': '50%', ...(middle.slug && { viewTransitionName: 'co-' + middle.slug }) } as CSSProperties}>
      {middle.slug && logoFile(middle.slug) && <Logo of={middle.slug} name={middle.name} />}<b>{middle.name}</b> <span>{middle.line}</span>
    </span>
    {around.map((n, i) => <a key={n.slug} className={'co-node co-' + rows.seats[i].side + ' co-' + rows.seats[i].half + (rows.seats[i].end ? ' co-end' : '')} href={companyPath(n.slug)}
      style={{ '--row': rows.seats[i].row, '--x': at[i].x + '%', '--y': at[i].y + '%', '--thick': thick(n.shared) + 'px', viewTransitionName: 'co-' + n.slug } as CSSProperties}>
      {logoFile(n.slug) && <Logo of={n.slug} name={n.name} />}<b>{n.name}</b> <span>in {n.shared} of these</span>
    </a>)}
  </nav>
}
