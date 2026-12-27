import React, { type CSSProperties } from 'react'
import { COPY, MAX_NEIGHBOURS, companyPath, fill, ring, rowsAround, type Company } from '@/lib/companies'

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
  const at = ring(around.length), rows = rowsAround(around.length)
  return <section className="co-net">
    <h2>{COPY.company.map}</h2>
    <p>{COPY.company.mapNote}{company.neighbours.length > around.length && ' ' + fill(COPY.company.mapMore, { shown: around.length })}</p>
    <nav className="co-map" aria-label={COPY.company.map} style={{ '--tall': around.length < 3 ? '11rem' : around.length < 5 ? '21rem' : '30rem' } as CSSProperties}>
      <svg className="co-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {around.map((n, i) => <line key={n.slug} x1={50} y1={50} x2={at[i].x} y2={at[i].y} strokeWidth={thick(n.shared)} vectorEffect="non-scaling-stroke" />)}
      </svg>
      <span className="co-node co-me" style={{ '--row': rows.middle, '--x': '50%', '--y': '50%', viewTransitionName: 'co-' + company.slug } as CSSProperties}>
        <b>{company.name}</b> <span>{stories(company.stories.length)}</span>
      </span>
      {around.map((n, i) => <a key={n.slug} className={'co-node co-' + rows.seats[i].side + ' co-' + rows.seats[i].half + (rows.seats[i].end ? ' co-end' : '')} href={companyPath(n.slug)}
        style={{ '--row': rows.seats[i].row, '--x': at[i].x + '%', '--y': at[i].y + '%', '--thick': thick(n.shared) + 'px', viewTransitionName: 'co-' + n.slug } as CSSProperties}>
        <b>{n.name}</b> <span>in {n.shared} of these</span>
      </a>)}
    </nav>
  </section>
}
