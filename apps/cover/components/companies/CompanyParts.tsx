import React from 'react'
import { COPY, companyPath, fill, storyHref, type Company } from '@/lib/companies'
import { desks, fullDate } from '@/lib/desks'

/** Every story that names the company, each ending on the question it left open. */
export function CompanyStories({ company }: { company: Company }) {
  return <section><h2>{COPY.company.stories}</h2>
    <div className="desk-stories co-stories">{company.stories.map(s => <article key={s.item.id}>
      <time className="sc" dateTime={s.item.date}>{fullDate(s.item.date)}</time>
      <h3><a href={storyHref(s)}>{s.item.headline}</a></h3>
      <p>{s.item.dek}</p>
      {s.item.question && <p className="co-q"><span>{COPY.company.question}</span> {s.item.question}</p>}
      <p className="co-prov"><a className="desk-source" href={s.item.url}>{s.item.source}</a> · <a href={'/' + desks[s.item.subsector].slug}>{desks[s.item.subsector].label}</a></p>
    </article>)}</div>
  </section>
}

/** The publishers' own sentences about the company, word for word, from the money, behaviour and technology lanes. */
export function CompanyWords({ company }: { company: Company }) {
  if (!company.reports.length) return null
  return <section><h2>{COPY.company.words}</h2>
    <ul className="co-rows">{company.reports.map(r => <li key={r.url}>
      {r.quotes.map(q => <p className="co-quote" key={q}><q cite={r.url}>{'\u201c' + q.replace(/"([^"]*)"/g, '\u2018$1\u2019') + '\u201d'}</q></p>)}
      <p className="co-prov"><time dateTime={r.date}>{fullDate(r.date)}</time> · <a className="desk-source" href={r.url}>{r.source}: {r.headline}</a></p>
    </li>)}</ul>
  </section>
}

/** What the company put on its own pages, as the big tech lane printed it: its own title, its address and the day. */
export function CompanyMoves({ company }: { company: Company }) {
  if (!company.moves.length) return null
  return <section><h2>{fill(COPY.company.moves, { name: company.name })}</h2>
    <ul className="co-rows">{company.moves.map(m => <li key={m.url + m.date}>
      <p className="co-move"><a href={m.url}>{m.headline}</a></p>
      <p className="co-prov"><time dateTime={m.date}>{fullDate(m.date)}</time> · {m.source}</p>
    </li>)}</ul>
  </section>
}

/** The list: a name, a block for every story, and who it shares them with. */
export function CompanyRows({ companies }: { companies: Company[] }) {
  return <ol className="co-list">{companies.map(c => <li key={c.slug}>
    <a className="co-name" href={companyPath(c.slug)}><b style={{ viewTransitionName: 'co-' + c.slug }}>{c.name}</b></a>
    <span className="co-count"><span className="co-blocks" aria-hidden="true">{c.stories.map(s => <i key={s.item.id} />)}</span> {c.stories.length} stories</span>
    {c.neighbours.length > 0 && <p>{COPY.index.with} {c.neighbours.slice(0, 3).map((n, i, all) => <React.Fragment key={n.slug}>
      {i > 0 && (i === all.length - 1 ? ' and ' : ', ')}<a href={companyPath(n.slug)}>{n.name}</a></React.Fragment>)}</p>}
  </li>)}</ol>
}
