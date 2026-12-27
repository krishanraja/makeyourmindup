import React from 'react'
import { along, scale, written } from '@/lib/number-format'
import { counted, numberPath, says, type Measured } from '@/lib/numbers'
import { COPY } from '@/lib/pictures'
import { Sheet, type Place } from './Sheet'

/** The numbers the front page shows, first choice first: how much AI is used, how much employers ask for it, and what
 *  happened to creative work. */
const ORDER = ['businesses-using-ai', 'ai-in-job-adverts', 'media-jobs', 'arts-jobs', 'software-jobs', 'new-ai-companies', 'ai-research-papers']
export const forFront = (all: Measured[] | null, most = 3) => ORDER.flatMap(slug => all?.find(n => n.slug === slug) ?? []).slice(0, most)

/** Measured numbers drawn large: the figure, its shape since the first date, and the sentence that says what it means. */
export function NumberSheet({ numbers, place }: { numbers: Measured[]; place: Place }) {
  if (numbers.length < 2) return null
  return <Sheet id="pi-numbers" kind="numbers" paper="mint" place={place} title={COPY.numbers.title} more={{ href: '/numbers', text: COPY.numbers.more }}>
    <ul className="nt">{numbers.map(n => {
      const first = n.lines[0], places = along(n.days), ticks = scale(Math.max(...first.values)), top = ticks[ticks.length - 1]
      const points = first.values.map((v, i) => (places[i] * 100).toFixed(1) + ',' + (100 - v / top * 100).toFixed(1)).join(' ')
      return <li key={n.slug}><a href={numberPath(n.slug)}>
        <span className="nt-big" aria-hidden="true">{written(first.now, n.unit)}</span>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polygon points={'0,100 ' + points + ' 100,100'} /></svg>
        <span className="nt-ends" aria-hidden="true"><span>{n.days[0].slice(0, 4)}</span><span>{n.lines.length > 1 && first.label}</span><span>{n.days[n.days.length - 1].slice(0, 4)}</span></span>
        <strong>{n.question}</strong>
      </a><p>{says(n)}</p><p className="nt-by">{counted(n)}</p></li>
    })}</ul>
  </Sheet>
}
