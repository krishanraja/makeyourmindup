'use client'

import React, { useEffect, useRef, useState } from 'react'
import { JoinBox } from '@/components/companies/JoinBox'
import { NameMap } from '@/components/companies/CompanyMap'
import { useMounted } from '@/components/useMounted'
import { useUntil } from '@/components/useUntil'
import copy from '@/content/your-answers.json'
import { fullDate } from '@/lib/desks'
import { around, changes, drop, plain, written, type Later, type Own } from '@/lib/own-answers'
import { useOwn } from './store'

const COPY = copy.page
const times = (n: number) => n === 1 ? 'once' : n === 2 ? 'twice' : n + ' times'
const answers = (n: number) => n + (n === 1 ? ' answer' : ' answers')

/** Everything the reader has answered, newest first, drawn from their own browser. */
export function OwnPage({ later, site, until }: { later: Record<string, Later>; site: string; until: number }) {
  const awake = useMounted(), on = useUntil(until)
  const [list, change] = useOwn()
  const [gone, setGone] = useState<Own[]>([]), [note, setNote] = useState('')
  const undo = useRef<HTMLButtonElement>(null), rows = useRef(new Map<string, HTMLLIElement>()), move = useRef<string | null>(null)
  // What was pressed has gone. Take the reader's place to Undo, or after it to the answer that came back.
  useEffect(() => {
    if (move.current === null) return
    const to = move.current ? rows.current.get(move.current) : undo.current
    if (to) { to.focus({ preventScroll: true }); move.current = null }
  })
  if (!awake) return null

  const remove = (what: Own[]) => { if (change(now => what.reduce((l, o) => drop(l, o.id), now))) { move.current = ''; setGone(what); setNote('') } else setNote(COPY.failed) }
  const bring = () => { if (change(now => [...gone.filter(o => !now.some(n => n.id === o.id)), ...now])) { move.current = gone[0].id; setGone([]) } }
  const taken = <p className="oa-gone"><span role="status">{COPY.removed}</span> <button type="button" ref={undo} onClick={bring}>{COPY.undo}</button></p>
  if (!list.length) return <div className="oa-page">{gone.length > 0 && taken}<p className="section-dek">{COPY.empty} {on && COPY.how}</p><p><a href="/">{COPY.start}</a></p></div>

  const moved = changes(list), names = around(list)
  // A removed answer leaves its Undo where it stood, so the reader never has to look for it.
  const shown = [...list, ...gone.filter(o => !list.some(x => x.id === o.id))].sort((a, b) => b.at - a.at)
  const take = () => { const done = (n: string) => () => setNote(n), copying = navigator.clipboard?.writeText(plain(list, site, fullDate)); if (copying) copying.then(done(COPY.copied), done(COPY.notCopied)); else setNote(COPY.notCopied) }
  return <div className="oa-page">
    <p className="section-dek">{COPY.dek}</p>
    <p>{answers(list.length)}. {moved > 0 && 'You changed your mind ' + times(moved) + '.'}</p>
    {names.length > 1 && <section><h2>{COPY.map}</h2><NameMap label={COPY.map} middle={{ name: COPY.you, line: answers(list.length) }} around={names} /></section>}
    <section><h2 className="sr">{COPY.title}</h2><ol className="oa-log">{shown.map(o => {
      if (!list.includes(o)) return <li key={o.id}>{taken}</li>
      const next = later[o.id], open = next && !list.some(x => x.id === next.id || x.after === o.id)
      return <li key={o.id} tabIndex={-1} ref={el => { if (el) rows.current.set(o.id, el); else rows.current.delete(o.id) }}>
        <time dateTime={written(o.at)}>{fullDate(written(o.at))}</time>
        <h3>{o.q}</h3>
        {o.mind && <p>{o.mind === 'same' ? copy.box.stillTrue : copy.box.changedMind}</p>}
        <blockquote>{o.text}</blockquote>
        <p>{COPY.under} <a href={o.href}>{o.h}</a>, {fullDate(o.day)}</p>
        {open && <p>{COPY.later} <a href={next.href}>{next.h}</a></p>}
        <p className="oa-do"><button type="button" onClick={() => remove([o])} aria-label={COPY.remove + ': ' + o.q}>{COPY.remove}</button></p>
      </li>
    })}</ol></section>
    <p>{COPY.cleared}</p>
    <p className="oa-do"><button type="button" onClick={take}>{COPY.copy}</button> <button type="button" onClick={() => remove(list)}>{COPY.removeAll}</button> <span role="status">{note}</span></p>
    <JoinBox src="your-answers" />
  </div>
}
