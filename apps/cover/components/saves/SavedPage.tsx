'use client'

import React, { useEffect, useRef, useState } from 'react'
import { JoinBox } from '@/components/companies/JoinBox'
import { Picture } from '@/components/edition/Story'
import { Logo } from '@/components/pictures/Logo'
import { useMounted } from '@/components/useMounted'
import copy from '@/content/saves.json'
import { fullDate } from '@/lib/desks'
import { logoFile, logoIn } from '@/lib/logos'
import { DEFAULT_IMAGE, roomImage } from '@/lib/room-images'
import { asNotes, carryHref, dropSave, saveRef, toCarry, type Saved } from '@/lib/saves'
import { useSaves } from './store'
import { Mark } from './Save'

const COPY = copy.page, BRAIN = copy.brain
/** The number itself, our piece's cover, the logo of the company in it, or the photograph of its industry. */
function Tile({ s }: { s: Saved }) {
  const ref = saveRef(s.id)!, logo = ref.kind === 'company' && logoFile(ref.key) ? { key: ref.key, name: s.title } : logoIn(s.title)
  return <span className="sv-tile">{s.fig ? <b>{s.fig}</b> : s.cover ? <Picture src={s.cover} fallback={DEFAULT_IMAGE} /> : logo ? <Logo of={logo.key} name={logo.name} /> : <Picture src={s.room ? roomImage(s.room) : DEFAULT_IMAGE} />}</span>
}

/** Everything the reader saved, newest first, drawn from their own browser, and the way to a Brain of their own. */
export function SavedPage({ brain, site }: { /** Whose site the reader's own Brain is on, while it takes readers. */ brain: string | false; site: string }) {
  const awake = useMounted(), [list, change] = useSaves(), [gone, setGone] = useState<Saved | null>(null), [note, setNote] = useState('')
  const undo = useRef<HTMLButtonElement>(null), pressed = useRef(false)
  useEffect(() => { if (pressed.current) { undo.current?.focus({ preventScroll: true }); pressed.current = false } })
  if (!awake) return null
  const remove = (s: Saved) => { if (change(l => dropSave(l, s.id))) { pressed.current = true; setGone(s); setNote('') } else setNote(COPY.failed) }
  const taken = <p className="sv-gone"><span role="status">{COPY.removed}</span> <button type="button" ref={undo} onClick={() => { if (gone && change(l => [...l.filter(s => s.id !== gone.id), gone].sort((a, b) => b.at - a.at))) setGone(null) }}>{COPY.undo}</button></p>
  if (!list.length) return <div className="sv-page">{gone && taken}<p className="section-dek">{COPY.empty} {COPY.how}</p><p><a className="nb-btn" href="/">{COPY.start}</a></p></div>
  const shown = gone && !list.some(s => s.id === gone.id) ? [...list, gone].sort((a, b) => b.at - a.at) : list
  const copyAll = () => { const said = (n: string) => () => setNote(n), going = navigator.clipboard?.writeText(asNotes(list, COPY.heading, site)); if (going) going.then(said(COPY.copied), said(COPY.notCopied)); else setNote(COPY.notCopied) }
  return <div className="sv-page">
    <p className="section-dek">{COPY.dek}</p>
    {brain && <Carry site={brain} list={list} took={ids => change(l => l.map(s => ids.includes(s.id) ? { ...s, took: Date.now() } : s))} />}
    <ol className="sv-list">{shown.map(s => gone && s.id === gone.id && !list.includes(s) ? <li key={s.id}>{taken}</li> : <li key={s.id}>
      <Tile s={s} />
      <div><p className="sv-by">{COPY.kinds[saveRef(s.id)!.kind]} · {s.by}{s.day && s.day.length === 10 && <> · <time dateTime={s.day}>{fullDate(s.day)}</time></>}</p>
        <h2><a href={s.href}>{s.title}</a></h2></div>
      <button type="button" onClick={() => remove(s)}>{COPY.remove}<span className="sr">: {s.title}</span></button>
    </li>)}</ol>
    <p className="sv-do"><button type="button" onClick={copyAll}>{COPY.copy}</button> <span role="status">{note}</span></p>
    <p>{brain ? COPY.cleared : COPY.clearedAlone}</p>
    <JoinBox />
  </div>
}

/** One press takes the newest saves that have not gone before to the reader's own Brain. */
function Carry({ site, list, took }: { site: string; list: Saved[]; took: (ids: string[]) => void }) {
  const { ids, fresh } = toCarry(list), n = ids.length
  const say = fresh === 0 ? BRAIN.again : n === 1 ? BRAIN.one : (fresh > n ? BRAIN.some : BRAIN.many).replace('{n}', String(n)).replace('{of}', String(fresh))
  return <section className="sv-brain paper paper-mint">
    <Mark />
    <h2>{BRAIN.title}</h2>
    <p>{BRAIN.line}</p>
    <p className="sv-do">
      {fresh === 0 && <><b>{BRAIN.all}</b> <a className="nb-btn" href="https://ctrl.mindmake.co/brain">{BRAIN.open}</a></>}
      {/* Marked once the link has gone: marking them first would change the link under the press to the next twelve. */}
      <a className={fresh === 0 ? undefined : 'nb-btn'} href={carryHref(ids)} onClick={() => { setTimeout(() => took(ids)) }}>{say}</a>
    </p>
    <p className="sv-note">{BRAIN.note.replace('{brain}', site)}</p>
  </section>
}
