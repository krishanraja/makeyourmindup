import React from 'react'
import { fullDate } from '@/lib/desks'
import { COPY, JOBS, price, soldIn, type Market, type Tool } from '@/lib/pictures'
import { Logo } from './Logo'

/** Every price held, by what the tool does: each plan in each market, the day it was read and a link to the page. */
export function ToolTable({ tools }: { tools: Tool[] }) {
  const c = COPY.tools, markets = Object.keys(c.markets) as Market[], by = Object.fromEntries(markets.map(m => [m, soldIn(tools, m)])) as Record<Market, Tool[]>
  return <>{JOBS.map(job => <section key={job}><h2>{c.jobs[job]}</h2>
    <ul className="tt">{tools.filter(t => t.job === job).map(t => <li key={t.key}>
      <Logo of={t.key} name={t.name} />
      <h3><a href={t.url} rel="noopener">{t.name}</a></h3>
      {markets.map(m => { const here = by[m].find(x => x.key === t.key); return here && <div key={m} className="tt-m"><h4>{c.markets[m]}</h4>
        <ul>{here.plans.map(p => <li key={p.name}><b>{price(p.month, p.currency)}</b> <span>{p.name}{p.year !== undefined && ', ' + c.yearly}</span></li>)}</ul></div> })}
      <p>{c.read.replace('{day}', fullDate([...t.plans].sort((a, b) => b.seen.localeCompare(a.seen))[0].seen))}</p>
    </li>)}</ul>
  </section>)}</>
}
