import React from 'react'
import { COPY, counted, numberPath, says, yearAgo, type Measured, type NumberStory } from '@/lib/numbers'
import { along, scale, written } from '@/lib/number-format'
import { fullDate } from '@/lib/desks'
import './numbers.css'

/** The shape of a number, small: the same two lines as its own page, and no figures, which stand beside it. */
function Spark({ n }: { n: Measured }) {
  const places = along(n.days), ticks = scale(Math.max(...n.lines.flatMap(l => l.values))), top = ticks[ticks.length - 1]
  return <svg className="nu-spark" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    {n.lines.map((l, i) => {
      const points = l.values.map((v, j) => (places[j] * 100).toFixed(1) + ',' + (100 - v / top * 100).toFixed(1)).join(' ')
      return <g key={l.label} className={'nu-path-' + i}><polyline points={points} />{i > 0 && <polyline className="nu-hollow" points={points} />}</g>
    })}
  </svg>
}

/** Numbers as ruled rows: the question, the figures over their shape, the sentence that says what they mean, and where
 *  it comes from. The figures are in the sentence too, so only the sentence is read aloud. */
export function NumberRows({ numbers }: { numbers: Measured[] }) {
  return <ol className="nu-list">{numbers.map(n => <li key={n.slug}>
    <a className="nu-name" href={numberPath(n.slug)}>{n.question}</a>
    <div className="nu-look">
      <div className="nu-now" aria-hidden="true">{n.lines.map((l, i) => <p key={l.label}><b>{written(l.now, n.unit)}</b> <span><i className={'nu-key nu-key-' + i} /> {l.label}</span></p>)}{n.unit === 'index' && <p className="nu-of">{COPY.of100}</p>}</div>
      <Spark n={n} />
    </div>
    <p>{says(n)} {yearAgo(n)}</p>
    <p className="nu-by">{counted(n)}</p>
  </li>)}</ol>
}

/** Every figure in the chart, newest first, for a reader who would rather have a table or cannot see a line. */
export function NumberTable({ n }: { n: Measured }) {
  return <details className="nu-all"><summary>{COPY.table}</summary>
    <table><caption className="sr">{n.name}{n.unit === 'index' && ', ' + COPY.of100}</caption>
      <thead><tr><th scope="col">{n.unit === 'count' ? 'Week of' : 'Date'}</th>{n.lines.map(l => <th scope="col" key={l.label}>{l.label}</th>)}</tr></thead>
      <tbody>{n.days.map((day, i) => <tr key={day}><th scope="row">{fullDate(day)}</th>{n.lines.map(l => <td key={l.label}>{written(l.values[i], n.unit)}</td>)}</tr>).reverse()}</tbody>
    </table>
  </details>
}

/** The stories that use the number's words, newest first. */
export function NumberStories({ title, stories }: { title: string; stories: NumberStory[] }) {
  return <section><h2>{title}</h2>
    <div className="desk-stories">{stories.map(s => <article key={s.id}>
      <time className="sc" dateTime={s.day}>{fullDate(s.day)}</time>
      <h3><a href={s.href}>{s.headline}</a></h3>
      <p>{s.dek}</p>
      <p className="nu-by"><a href={s.url}>{s.source}</a></p>
    </article>)}</div>
  </section>
}
