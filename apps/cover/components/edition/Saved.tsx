'use client'

import { useEffect, useRef, useState } from 'react'
import { CONFIG, SITE } from '@/lib/content'
import { handoffView } from '@/lib/handoff'
import { deskLimit, loadDesks } from '@/lib/my-desks'
import { noteDate, notesText, parseSaveId, saveSignupUrl, type SaveEntry, type Saveable } from '@/lib/saves'
import { SubscribeForm } from './Subscribe'
import { OPEN_SAVED, SaveGlyph, save, unsave, useSaves, type SavedMode } from './Save'
import './calm.css'
import './saves.css'

/**
 * The Saved sheet: the Subscribe sheet's dialog, holding what this device saved, with Copy as notes (a plain list with
 * sources and dates). It opens three ways: "Saved 3" beside the Brain Food button, the first save ever (with the one
 * email ask, its sign-up carrying src=save so it is counted as a save's), and a Brain Food Save link
 * (makeyourmindup.ai/?save=<id>&from=bf), which lands with the story already saved and an Undo.
 *
 * The hand-off (Build 7, lib/handoff.ts) is drawn only from handoffView, which is null while NEXT_PUBLIC_BRAIN_HANDOFF
 * is off. When it is on, its press is the sheet's one primary action and Copy as notes steps back to an outlined pill.
 * This file holds no word of the hand-off's copy: every word comes from site.json brainHandoff through handoffView.
 */
export function SavedSheet() {
  const list = useSaves()
  const [mode, setMode] = useState<SavedMode | null>(null)
  const [landed, setLanded] = useState<Saveable | null>(null)
  const [undone, setUndone] = useState(false)
  const [copied, setCopied] = useState<'no' | 'yes' | 'manual'>('no')
  const opener = useRef<Element | null>(null)
  const close = () => setMode(null)

  useEffect(() => {
    const show = (e: Event) => {
      opener.current = document.activeElement
      setCopied('no')
      setMode((e as CustomEvent<SavedMode>).detail ?? { mode: 'list' })
    }
    addEventListener(OPEN_SAVED, show)
    return () => removeEventListener(OPEN_SAVED, show)
  }, [])

  // A Brain Food Save link: find the story (app/api/save), keep it, and open the sheet on it with Undo. The save
  // parameter leaves the address at once, so a reload after Undo does not save it again.
  useEffect(() => {
    const q = new URLSearchParams(location.search)
    const id = parseSaveId(q.get('save'))
    if (!q.has('save')) return
    const url = new URL(location.href)
    url.searchParams.delete('save')
    history.replaceState(history.state, '', url.pathname + url.search + url.hash)
    if (!id) return
    const raw = q.get('save') as string
    let live = true
    fetch('/api/save?id=' + encodeURIComponent(raw), { headers: { accept: 'application/json' } })
      .then((r) => r.json().catch(() => ({})))
      .then((data: { ok?: boolean; entry?: Saveable }) => {
        if (!live) return
        opener.current = document.activeElement
        if (!data.ok || !data.entry) return setMode({ mode: 'missing' })
        save(data.entry, q.get('src') || 'bf-link')
        setLanded(data.entry)
        setUndone(false)
        setMode({ mode: 'landed', id: data.entry.id })
      })
      .catch(() => live && setMode({ mode: 'missing' }))
    return () => {
      live = false
    }
  }, [])

  useEffect(() => {
    if (!mode) return
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setMode(null)
    document.addEventListener('keydown', key)
    return () => {
      document.removeEventListener('keydown', key)
      ;(opener.current as HTMLElement | null)?.focus?.()
    }
  }, [mode])

  if (!mode) return null
  const notes = notesText(list, SITE.saves.notesHeading, CONFIG.siteUrl)
  const keep = handoffView(list, { desks: readDesks() })
  async function copy() {
    try {
      await navigator.clipboard.writeText(notes)
      setCopied('yes')
    } catch {
      setCopied('manual')
    }
  }
  return (
    <div className="bf-layer sv-layer">
      <div className="bf-scrim" onClick={close} aria-hidden="true" />
      <section className="bf-sheet sv-sheet" role="dialog" aria-modal="true" aria-labelledby="sv-h">
        <button className="bf-close" type="button" aria-label="Close" onClick={close}>
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.6" fill="none" />
          </svg>
        </button>
        <span className="bf-k">
          <SaveGlyph /> {SITE.saves.kicker}
        </span>
        <h2 id="sv-h">{SITE.saves.title}</h2>

        {mode.mode === 'landed' && landed && (
          <p className="sv-landed" role="status">
            {undone ? SITE.saves.undone : SITE.saves.landed}{' '}
            {!undone && (
              <button
                type="button"
                className="sv-undo"
                onClick={() => {
                  unsave(landed.id)
                  setUndone(true)
                }}
              >
                {SITE.saves.undo}
              </button>
            )}
          </p>
        )}
        {mode.mode === 'missing' && (
          <p className="sv-landed" role="status">
            {SITE.saves.missing}
          </p>
        )}

        <p>{SITE.saves.note}</p>

        {mode.mode === 'first' && (
          <>
            <p className="sv-ask">{SITE.saves.ask}</p>
            <SubscribeForm url={saveSignupUrl(location.href)} />
          </>
        )}

        {list.length ? (
          <>
            <ol className="sv-list">
              {list.map((e) => (
                <Row key={e.id} e={e} />
              ))}
            </ol>
            {keep && (
              <div className="sv-keep">
                <p>{keep.line}</p>
                <div className="sv-acts">
                  <a href={keep.href} data-primary="">
                    {keep.action}
                  </a>
                  <span className="bf-note">{keep.count}</span>
                </div>
                <p className="bf-note">{keep.note}</p>
              </div>
            )}
            <div className={'sv-acts' + (keep ? ' sv-second' : '')}>
              <button type="button" onClick={copy}>
                {SITE.saves.copy}
              </button>
              {copied === 'yes' && (
                <span className="bf-note" role="status">
                  {SITE.saves.copied}
                </span>
              )}
            </div>
            {copied === 'manual' && (
              <>
                <p className="bf-note">{SITE.saves.copyFallback}</p>
                <textarea className="sv-notes" readOnly value={notes} rows={8} onFocus={(e) => e.currentTarget.select()} />
              </>
            )}
          </>
        ) : (
          <p className="sv-empty">{SITE.saves.empty}</p>
        )}
      </section>
    </div>
  )
}

/** The desks the reader chose on the edition (Edition.tsx keeps them, lib/my-desks.ts), in the order chosen, or none.
 *  Up to three while My desks is on and one while it is off, whatever an earlier build kept, so the privacy page's
 *  sentence (lib/handoff.ts handoffPrivacy) stays true; they travel with the saves as the reader's first clusters. lib/handoff.ts drops
 *  anything that is not a known desk, so "all" travels as nothing. */
function readDesks(): string[] {
  try {
    return loadDesks(localStorage, deskLimit())
  } catch {
    return []
  }
}

function Row({ e }: { e: SaveEntry }) {
  const external = e.href.startsWith('https://')
  return (
    <li>
      <span className="sv-t">
        <a href={e.href} {...(external ? { rel: 'noopener' } : {})}>
          {e.title}
        </a>
        <span className="sv-meta">
          {e.source} · {noteDate(e.date)}
        </span>
      </span>
      <button type="button" className="sv-x" aria-label={SITE.saves.remove + ': ' + e.title} onClick={() => unsave(e.id)}>
        {SITE.saves.remove}
      </button>
    </li>
  )
}
