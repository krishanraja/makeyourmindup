'use client'

import React, { useEffect, useId, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { sendTally } from '@/components/TallyBeacon'
import copy from '@/content/your-answers.json'
import { fullDate } from '@/lib/desks'
import { keep, LONGEST, returning, type Asks } from '@/lib/own-answers'
import { useOwn } from './store'
import './own.css'

const COPY = copy.box
/** Words typed and not yet kept, for as long as the page is open: closing a card or moving on never loses them. */
const drafts = new Map<string, string>()

export default function Box({ id, asks, token }: { id: string; asks: Asks; token: string }): React.ReactNode {
  const ask = asks[id]
  const [list, change] = useOwn()
  const [writing, setWriting] = useState(() => drafts.has(id)), [failed, setFailed] = useState(false)
  const field = useRef<HTMLTextAreaElement>(null), result = useRef<HTMLDivElement>(null), opener = useRef<HTMLButtonElement>(null)
  /** Where the reader's place goes next. Set only by a press in this box, so no other box can take it. */
  const move = useRef<'field' | 'result' | 'opener' | null>(null)
  const label = useId()
  const mine = list.find(o => o.id === id), back = useMemo(() => returning(list, asks)[id] ?? null, [list, asks, id])
  // The control that was pressed goes. Take the reader's place to what took its place.
  useEffect(() => {
    const to = { field, result, opener }
    if (move.current && to[move.current].current) { to[move.current].current!.focus({ preventScroll: true }); move.current = null }
  })

  const write = () => { move.current = 'field'; setWriting(true) }
  const shut = () => { drafts.delete(id); move.current = mine ? 'result' : 'opener'; setWriting(false); setFailed(false) }
  function save(text: string, mind?: 'same' | 'changed') {
    let there = false
    const stored = change(now => {
      const next = keep(now, id, ask, text, Date.now(), back && mind ? { to: back, mind } : undefined)
      there = next !== now
      return next
    })
    // Never say it is kept unless it is: the words stay in the field, and the reader is told.
    if (!stored || !there) return setFailed(true)
    if (!mine) sendTally('save', token)
    drafts.delete(id)
    setFailed(false)
    move.current = 'result'
    setWriting(false)
  }
  function submit(e: FormEvent) {
    e.preventDefault()
    const text = field.current?.value.trim()
    if (text) save(text, back ? 'changed' : undefined)
    else field.current?.focus()
  }
  function key(e: KeyboardEvent<HTMLTextAreaElement>) {
    // While a word is still being composed the keys belong to the keyboard. Safari says so only by the old key code.
    if (e.nativeEvent.isComposing || e.keyCode === 229) return
    // One line, so Enter keeps it.
    if (e.key === 'Enter') { e.preventDefault(); e.currentTarget.form?.requestSubmit() }
    // Escape shuts the field, not the card it is on.
    if (e.key === 'Escape') { e.preventDefault(); e.nativeEvent.stopImmediatePropagation(); shut() }
  }
  const problem = failed && <p role="alert">{COPY.failed}</p>

  if (writing) return <form className="oa" onSubmit={submit}>
    <label htmlFor={label}>{back ? COPY.now : COPY.label}</label>
    <textarea ref={field} id={label} rows={2} maxLength={LONGEST} defaultValue={drafts.get(id) ?? mine?.text} onChange={e => { drafts.set(id, e.target.value) }} onKeyDown={key} enterKeyHint="done" autoComplete="off" aria-describedby={label + '-p'} />
    <p id={label + '-p'}>{COPY.private} <a href="/privacy">Privacy</a></p>
    {problem}
    <p className="oa-do"><button type="submit">{COPY.keep}</button> <button type="button" onClick={shut}>{COPY.close}</button></p>
  </form>

  if (mine) return <div className="oa" ref={result} tabIndex={-1}>
    <p>{mine.mind === 'same' ? COPY.stillTrue : mine.mind === 'changed' ? COPY.changedMind : COPY.wrote}</p>
    <blockquote>{mine.text}</blockquote>
    {list.length === 1 && <p>{COPY.next}</p>}
    <p className="oa-do"><button type="button" onClick={write}>{COPY.change}</button> <a href="/your-answers">{COPY.all}</a></p>
  </div>

  if (back) return <div className="oa">
    <p>{COPY.back.replace('{day}', fullDate(back.day))} {back.q}</p>
    <p>{COPY.wrote}</p>
    <blockquote>{back.text}</blockquote>
    {problem}
    <p className="oa-do"><button type="button" ref={opener} onClick={() => save(back.text, 'same')}>{COPY.same}</button> <button type="button" onClick={write}>{COPY.changed}</button></p>
  </div>

  return <div className="oa oa-do"><button type="button" ref={opener} onClick={write}>{COPY.open}</button>
    {list.length > 0 && <> <a href="/your-answers">{COPY.all}</a></>}</div>
}
