'use client'

import React, { useEffect, useRef, useState } from 'react'
import { sendTally } from '@/components/TallyBeacon'
import copy from '@/content/saves.json'
import { addSave, dropSave, isSaved, saveRef, type Saveable } from '@/lib/saves'
import { changeSaves, savesNow } from './store'

const COPY = copy.landed
type State = { it?: Saveable; line: string; undo?: boolean }
/** Where a Save link in Brain Food lands (makeyourmindup.ai/?save=<id>&from=bf&src=edition-<day>): the story is saved
 *  already, and one bar at the foot of the page says so, with Undo and the way to the list, where a Brain is offered. */
export function Landed() {
  const [now, setNow] = useState<State | null>(null), shut = useRef<HTMLButtonElement>(null), asked = useRef(false)
  useEffect(() => {
    const url = new URL(location.href), raw = url.searchParams.get('save')
    if (raw === null || asked.current) return
    asked.current = true
    // The save leaves the address at once, so a reload after Undo does not save it again.
    url.searchParams.delete('save')
    history.replaceState(history.state, '', url.pathname + url.search + url.hash)
    const ref = saveRef(raw)
    if (!ref) return setNow({ line: COPY.missing })
    const now = savesNow(), had = isSaved(now, ref.id) && now.find(s => dropSave([s], ref.id).length === 0)
    if (had) return setNow({ it: had, line: COPY.had })
    fetch('/api/kept?ids=' + encodeURIComponent(ref.id), { headers: { accept: 'application/json' } }).then(r => r.ok ? r.json() : Promise.reject(r.status)).then((got: { items: Saveable[]; down: string[] }) => {
      const it = got.items[0]
      if (!it) return setNow({ line: got.down.length ? COPY.down : COPY.missing })
      let there = false
      const kept = changeSaves(l => { const next = addSave(l, it, Date.now()); there = isSaved(next, it.id); return next })
      if (!kept || !there) return setNow({ line: copy.button.failed })
      sendTally('save')
      setNow({ it, line: COPY.saved, undo: true })
    }).catch(() => setNow({ line: COPY.down }))
  }, [])
  if (!now) return null
  const { it } = now
  return <aside className="sv-bar paper paper-mint" aria-label={copy.page.title}>
    <p role="status">{now.line}{it && <> <b>{it.title}</b></>}</p>
    <p className="sv-do">
      {it && <a className="nb-btn" href="/saved">{copy.button.all}</a>}
      {it && now.undo && <button type="button" onClick={() => { if (changeSaves(l => dropSave(l, it.id))) { setNow({ line: COPY.undone }); shut.current?.focus() } }}>{COPY.undo}</button>}
      <button type="button" ref={shut} onClick={() => setNow(null)}>{COPY.close}</button>
    </p>
  </aside>
}
