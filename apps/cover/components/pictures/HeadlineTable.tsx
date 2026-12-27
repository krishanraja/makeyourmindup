import React from 'react'
import { companyPath } from '@/lib/companies'
import { deskKeys, desks } from '@/lib/desks'
import { COPY, namedIn, type Headline, type Headlines } from '@/lib/pictures'
import { Logo } from './Logo'

const short = (day: string) => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(day))
const Line = ({ of: h }: { of: Headline }) => <><a href={h.url} rel="noopener">{h.title}</a> <span>{h.outlet}, {short(h.day)}</span></>

/** Every name the headlines hold, each with its newest headline and the rest a press away, then every figure as a table
 *  that can be read without the picture. */
export function HeadlineTable({ data, pages }: { data: Headlines; /** Companies that have a page of their own. */ pages: string[] }) {
  const all = namedIn(data, 'all', 99), c = COPY.headlines
  return <>
    <section><h2>{c.what}</h2>
      <ul className="ht-said">{all.filter(n => n.headlines.length).map(({ key, name, headlines: [first, ...rest] }) => <li key={key}>
        <Logo of={key} name={name} />
        <div>
          <h3>{name}</h3>
          <p><Line of={first} /></p>
          {(rest.length > 0 || pages.includes(key)) && <div className="ht-more">
            {rest.length > 0 && <details><summary>{c.rest.replace('{n}', String(rest.length))}<span className="sr"> {c.restOf.replace('{name}', name)}</span></summary>
              <ul>{rest.map(h => <li key={h.url + h.title}><Line of={h} /></li>)}</ul></details>}
            {pages.includes(key) && <a href={companyPath(key)}>{c.ours.replace('{name}', name)}</a>}
          </div>}
        </div>
      </li>)}</ul>
    </section>
    <section><h2>{c.table}</h2>
      <div className="ht-wrap" tabIndex={0} role="region" aria-label={c.table}><table className="ht"><thead><tr><th scope="col">{c.name}</th><th scope="col">{c.total}</th>{deskKeys.map(k => <th key={k} scope="col">{desks[k].label}</th>)}</tr></thead>
        <tbody>{all.map(n => <tr key={n.key}><th scope="row">{n.name}</th><td><b>{n.total}</b></td>{deskKeys.map(k => <td key={k}>{n.rooms[k] ?? 0}</td>)}</tr>)}</tbody></table></div>
    </section>
  </>
}
