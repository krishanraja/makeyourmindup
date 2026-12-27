import React from 'react'
import { COPY, companyPath, roomLabel, type Company, type CompanyStory } from '@/lib/companies'
import { fullDate } from '@/lib/desks'
import { OwnAnswer } from '@/components/own/OwnAnswer'

const CAST = 6
/** Who else is in a story, so that the reader sees why two companies meet on the map. */
function Cast({ cast }: { cast: CompanyStory['cast'] }) {
  if (!cast.length) return null
  const shown = cast.slice(0, cast.length === CAST + 1 ? CAST + 1 : CAST), more = cast.length - shown.length
  return <p className="co-cast">{COPY.company.cast} {shown.map((c, i) => <React.Fragment key={c.slug}>
    {i > 0 && (i === shown.length - 1 && !more ? ' and ' : ', ')}{c.page ? <a href={companyPath(c.slug)}>{c.name}</a> : c.name}</React.Fragment>)}{more > 0 && ' and ' + more + ' others'}</p>
}

/** Every story that names the company, newest first. */
export function CompanyStories({ company }: { company: Company }) {
  return <section><h2>{COPY.company.stories}</h2>
    <div className="desk-stories co-stories">{company.stories.map(s => <article key={s.id}>
      <time className="sc" dateTime={s.day}>{fullDate(s.day)}</time>
      <h3><a href={s.href}>{s.headline}</a></h3>
      <p>{s.dek}</p>
      {s.question && <p className="co-q"><span>{COPY.company.question}</span> {s.question}</p>}
      {s.question && <OwnAnswer id={s.id} />}
      <Cast cast={s.cast} />
      <p className="co-prov"><a className="desk-source" href={s.url}>{s.source}</a>{s.room && <> · <a href={'/' + roomLabel(s.room).slug}>{roomLabel(s.room).label}</a></>}</p>
    </article>)}</div>
  </section>
}

/** The list: a name, a block for every story, and who it shares them with. */
export function CompanyRows({ companies }: { companies: Company[] }) {
  return <ol className="co-list">{companies.map(c => <li key={c.slug}>
    <a className="co-name" href={companyPath(c.slug)}><b style={{ viewTransitionName: 'co-' + c.slug }}>{c.name}</b></a>
    <span className="co-count"><span className="co-blocks" aria-hidden="true">{c.stories.map(s => <i key={s.id} />)}</span> {c.stories.length} stories</span>
    {c.neighbours.length > 0 && <p>{COPY.index.with} {c.neighbours.slice(0, 3).map((n, i, all) => <React.Fragment key={n.slug}>
      {i > 0 && (i === all.length - 1 ? ' and ' : ', ')}<a href={companyPath(n.slug)}>{n.name}</a></React.Fragment>)}</p>}
  </li>)}</ol>
}
