'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { magazineIssue, printRules } from '@/lib/magazine'
import { addSave, carryHref, dropSave, isSaved, toCarry } from '@/lib/saves'
import { story, type Story } from '@/lib/edition'
import type { Headlines } from '@/lib/pictures'
import type { Desk, Snapshot } from '@/lib/hub'
import { changeSaves, savesNow, useSaves } from '../saves/store'
import { sendTally } from '../TallyBeacon'
import { SubscribeForm, useSubscription } from './Subscribe'
import { QUESTION } from './Opener'
import type { Reader } from './reader.mjs'
import './magazine.css'

type Props = {
  snapshot: Snapshot
  three: Story[]
  remaining: Snapshot['items']
  chart: Headlines | null
  desk: Desk
  select(d: Desk): void
  readersOpen: boolean
  fallback(): void
}

export function Magazine({ snapshot, three, remaining, chart, desk, select, readersOpen, fallback }: Props) {
  const root = useRef<HTMLElement>(null), dialog = useRef<HTMLDialogElement>(null)
  const instance = useRef<Reader | null>(null)
  const { open, show, close } = useSubscription()
  const [panel, setPanel] = useState<'menu' | 'failed' | null>(null)
  const active = open || !!panel
  // The same print budget for any number of stories. The main cut stays short
  // and the reader can choose another three without leaving the magazine.
  const [part, setPart] = useState(0)
  const parts = 1 + Math.ceil(remaining.length / 3)
  const pages = useMemo(() => part ? remaining.slice(3 * (part - 1), 3 * part).map(item => story(item, false)) : three,
    [three, part, remaining])
  const changePart = useCallback((n: number) => {
    if (location.hash) history.replaceState(history.state, '', location.pathname + location.search)
    setPanel(null)
    setPart(n)
  }, [])
  useEffect(() => {
    const reset = () => setPart(0)
    window.addEventListener('hashchange', reset)
    return () => window.removeEventListener('hashchange', reset)
  }, [])
  const [saved] = useSaves()
  const suspended = useRef(false)
  useEffect(() => {
    let disposed = false
    const place = root.current!
    const start = async () => {
      const { mountReader } = await import('./reader.mjs')
      if (disposed) return
      const issue = magazineIssue(snapshot.edition_date, pages, part ? null : chart, QUESTION, readersOpen, part, parts)
      const reader = mountReader(place, issue, printRules, {
        fallback,
        open(value) {
          if (value === 'more') changePart(part + 1)
          else if (value === 'subscribe') show()
          else setPanel(value)
        },
        kept: it => isSaved(savesNow(), it.id),
        toggle(it) {
          const had = isSaved(savesNow(), it.id)
          const changed = changeSaves(list => had ? dropSave(list, it.id) : addSave(list, it, Date.now()))
          if (!changed || had === isSaved(savesNow(), it.id)) return false
          if (!had) sendTally('save', undefined, 'keep-three')
          return true
        },
        carry() {
          const { ids } = toCarry(savesNow())
          return { ids, href: carryHref(ids) }
        },
      })
      instance.current = reader
      if (suspended.current) reader.suspend(true)
    }
    start().catch(() => { if (!disposed) fallback() })
    return () => { disposed = true; instance.current?.destroy(); instance.current = null }
  }, [snapshot, pages, chart, readersOpen, show, fallback, part, parts, changePart])

  useEffect(() => { instance.current?.refresh() }, [saved])
  useEffect(() => {
    suspended.current = active
    instance.current?.suspend(active)
    const el = dialog.current
    if (active && !el?.open) el?.showModal()
    else if (!active) el?.close()
  }, [active])
  const dismiss = () => { setPanel(null); if (open) close() }
  function jump(action: string) {
    dismiss()
    instance.current?.go(action, 'reader')
  }
  return (
    <section className="mz-root" ref={root} aria-label="Make Your Mind Up">
      <main data-print="reader" tabIndex={-1} aria-roledescription="magazine" aria-label="The edition">
        <canvas data-print="leaf" aria-hidden="true" />
        <canvas data-print="turn" aria-hidden="true" />
        <article data-print="copy" />
      </main>
      <div data-print="measure" aria-hidden="true" />
      <p role="status" className="mz-sr" data-print="status" />
      <div className="mz-opening" aria-hidden="true"><img src="/hub/wordmark-on-colour.svg" width="799" height="89" alt="" /></div>
      <dialog className="mz-panel paper paper-butter" ref={dialog} aria-labelledby="mz-caption" onCancel={dismiss}
        onClick={e => { if (e.target === e.currentTarget) dismiss() }}>
        <div className="mz-inside">
          <div className="mz-top">
            <h2 id="mz-caption">{open ? 'Brain Food' : panel === 'failed' ? 'Your saves' : 'Contents'}</h2>
            <button type="button" onClick={dismiss} aria-label="Close">×</button>
          </div>
          {open ? <div className="mz-subscribe">
            <p>Get the week’s best in one free email.</p>
            <SubscribeForm />
          </div> : panel === 'failed' ? <p>This browser could not change your saves. Check that it allows site storage.</p> :
          <nav aria-label="Edition contents">
            <button onClick={() => jump('cover')}>Cover</button>
            <button onClick={() => jump('food')}>Brain Food</button>
            {parts > 1 && <button onClick={() => changePart(part + 1 < parts ? part + 1 : 0)}>
              {part + 1 < parts ? 'More stories' : 'Top stories'}
            </button>}
            {part > 0 && <button onClick={() => changePart(part - 1)}>Earlier stories</button>}
            <a href="/?view=list">List view</a>
            <button onClick={() => jump('end')}>Your saves</button>
            <a href="/editions">Archive</a>
            <a href="/why">Why us</a>
            <select aria-label="Prioritise an industry" value={desk} onChange={e => { dismiss(); select(e.target.value as Desk) }}>
              <option value="all">All industries</option>
              {snapshot.subsectors.map(r => <option value={r.key} key={r.key}>{r.label}</option>)}
            </select>
          </nav>}
        </div>
      </dialog>
    </section>
  )
}
