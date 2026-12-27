'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'
import { fullDate } from '@/lib/desks'
import { bill, JOBS, price, soldIn, starter, type Job, type Market, type Tool } from '@/lib/pictures'
import { Logo } from './Logo'

type Words = { jobs: Record<Job, string>; markets: Record<Market, string>; market: string; bill: string; month: string; year: string; empty: string; yearly: string; plan: string; seen: string; clear: string }

/** What AI tools cost: a reader presses the tools they use and the bill adds itself up. Every line is a price read on the
 *  maker's own page, with the day it was read and a link to it. The page opens on one tool for each job, so the total
 *  means something before anything is pressed. Nothing pressed here leaves the page or is kept. */
export function ToolBill({ tools, words, first }: { tools: Tool[]; words: Words; /** The jobs an industry's page puts first. */ first?: Job }) {
  const [market, setMarket] = useState<Market>('US'), sold = useMemo(() => soldIn(tools, market), [tools, market])
  const [on, setOn] = useState<string[]>(() => starter(tools)), [plans, setPlans] = useState<Record<string, string>>({})
  const empty = useRef<HTMLParagraphElement>(null), cleared = useRef(false)
  useEffect(() => { if (cleared.current) { empty.current?.focus({ preventScroll: true }); cleared.current = false } })
  // The reader's own clock says which side of the Atlantic they are on. It is read here and goes nowhere.
  useEffect(() => { if (Intl.DateTimeFormat().resolvedOptions().timeZone === 'Europe/London') setMarket('GB') }, [])
  const lines = sold.filter(t => on.includes(t.key)).map(t => ({ tool: t, plan: t.plans.find(p => p.name === plans[t.key]) ?? t.plans[0] }))
  const sums = bill(lines.map(l => l.plan)), jobs = first ? [first, ...JOBS.filter(j => j !== first)] : JOBS
  const press = (key: string) => setOn(now => now.includes(key) ? now.filter(k => k !== key) : [...now, key])
  return <div className="tb">
    <div className="tb-shelf">
      <div className="pi-chips" role="group" aria-label={words.market}>
        {(Object.keys(words.markets) as Market[]).map(m => <button key={m} type="button" aria-pressed={market === m} onClick={() => setMarket(m)}>{words.markets[m]}</button>)}
      </div>
      {jobs.map(job => {
        const here = sold.filter(t => t.job === job)
        return here.length > 0 && <fieldset key={job}><legend>{words.jobs[job]}</legend>
          <div className="tb-tools">{here.map(t => <button key={t.key} type="button" aria-pressed={on.includes(t.key)} onClick={() => press(t.key)}>
            <Logo of={t.key} name={t.name} /><span>{t.name}</span><b>{price(t.plans[0].month, t.plans[0].currency)}</b>
          </button>)}</div>
        </fieldset>
      })}
    </div>
    <div className="tb-bill">
      <h3>{words.bill}</h3>
      {lines.length ? <>
        <ul>{lines.map(({ tool, plan }) => <li key={tool.key}>
          <span className="tb-tool">{tool.name}</span>
          <b>{price(plan.month, plan.currency)}</b>
          <span className="tb-plan">{tool.plans.length > 1
            ? <select aria-label={words.plan.replace('{name}', tool.name)} value={plan.name} onChange={e => setPlans(p => ({ ...p, [tool.key]: e.target.value }))}>{tool.plans.map(p => <option key={p.name} value={p.name}>{p.name}, {price(p.month, p.currency)}</option>)}</select>
            : plan.name}{plan.year !== undefined && <i>{words.yearly}</i>}</span>
          <a href={tool.url} rel="noopener"><span className="sr">{tool.name}, </span>{words.seen.replace('{day}', fullDate(plan.seen).replace(/ \d{4}$/, ''))}</a>
        </li>)}</ul>
        <div className="tb-sum" aria-live="polite">{sums.map((s, i) => <p key={s.currency} className={i ? 'tb-also' : undefined}>
          <b>{price(s.month, s.currency)}</b> <span>{words.month}</span> <em>{words.year.replace('{amount}', price(Math.round(s.year), s.currency))}</em></p>)}</div>
        <button type="button" className="tb-clear" onClick={() => { cleared.current = true; setOn([]) }}>{words.clear}</button>
      </> : <p className="tb-empty" ref={empty} tabIndex={-1}>{words.empty}</p>}
    </div>
  </div>
}
