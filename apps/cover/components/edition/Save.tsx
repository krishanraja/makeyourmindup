'use client'

import { useEffect, useState } from 'react'
import { SITE } from '@/lib/content'
import { ASKED_KEY, SAVES_KEY, addSave, isSaved, readSaves, removeSave, type SaveEntry, type Saveable } from '@/lib/saves'
import { countSave } from '../TallyBeacon'
import './saves.css'

/**
 * Save (Build 4 of the plan approved on 8 Dec 2026). The mark is the Note's own two halves, the right one mint, on every
 * story card, the phone's story card, each list row and each weekly card. A save is kept in this browser only
 * (lib/saves.ts), counted once by the surface it was pressed on, and the first save ever opens the Saved sheet with the
 * one email ask, which says where saves are kept. Every Save mark and the Saved sheet read one list through useSaves.
 */

const CHANGED = 'mymu:saves'
/** Open the Saved sheet: the list, the first save's ask, or a Brain Food link's landing. */
export const OPEN_SAVED = 'mymu:saved'
export type SavedMode = { mode: 'list' } | { mode: 'first' } | { mode: 'landed'; id: string } | { mode: 'missing' }
export const openSaved = (detail: SavedMode = { mode: 'list' }) => window.dispatchEvent(new CustomEvent<SavedMode>(OPEN_SAVED, { detail }))

function load(): SaveEntry[] {
  try {
    return readSaves(localStorage.getItem(SAVES_KEY))
  } catch {
    return []
  }
}

function store(list: SaveEntry[]) {
  try {
    localStorage.setItem(SAVES_KEY, JSON.stringify(list))
  } catch {}
  window.dispatchEvent(new Event(CHANGED))
}

/** Keep one thing. Returns whether it was new. The count goes with the surface it was pressed on. */
export function save(entry: Saveable, surface: string): boolean {
  const before = load()
  if (isSaved(before, entry.id)) return false
  const after = addSave(before, entry)
  if (!isSaved(after, entry.id)) return false
  store(after)
  countSave(surface)
  return true
}

export const unsave = (id: string) => store(removeSave(load(), id))

/** Whether the first save's ask has been shown on this device; marks it shown. */
function firstAsk(): boolean {
  try {
    if (localStorage.getItem(ASKED_KEY)) return false
    localStorage.setItem(ASKED_KEY, '1')
    return true
  } catch {
    return false
  }
}

/** The saves on this device, kept in step across every mark, the sheet and other tabs. Empty until mounted. */
export function useSaves(): SaveEntry[] {
  const [list, setList] = useState<SaveEntry[]>([])
  useEffect(() => {
    const sync = () => setList(load())
    sync()
    const other = (e: StorageEvent) => (e.key === null || e.key === SAVES_KEY) && sync()
    addEventListener(CHANGED, sync)
    addEventListener('storage', other)
    return () => {
      removeEventListener(CHANGED, sync)
      removeEventListener('storage', other)
    }
  }, [])
  return list
}

/** The mark: the Note's two halves, the right one mint. */
export function SaveGlyph() {
  return (
    <svg className="sv-g" viewBox="12 17 88 86" aria-hidden="true">
      <path d="M50 17a38 38 0 0 0 0 76z" fill="currentColor" />
      <path d="M62 27a38 38 0 0 1 0 76z" fill="#7EF0C0" />
    </svg>
  )
}

/** Save or unsave one story or piece. `surface` names where it was pressed, for the count (lib/tally.ts SRC). */
export function SaveMark({ entry, surface, className }: { entry: Saveable | null; surface: string; className?: string }) {
  const list = useSaves()
  if (!entry) return null
  const on = isSaved(list, entry.id)
  return (
    <button
      type="button"
      className={'sv' + (className ? ' ' + className : '')}
      aria-pressed={on}
      aria-label={SITE.saves.mark + ': ' + entry.title}
      onClick={(e) => {
        e.stopPropagation()
        if (on) return unsave(entry.id)
        const first = load().length === 0
        if (save(entry, surface) && first && firstAsk()) openSaved({ mode: 'first' })
      }}
    >
      <SaveGlyph />
      <span>{on ? SITE.saves.marked : SITE.saves.mark}</span>
    </button>
  )
}

/** "Saved 3", beside the Brain Food button. Nothing until there is a save. */
export function SavedButton({ className }: { className?: string }) {
  const n = useSaves().length
  if (!n) return null
  return (
    <button type="button" className={className} onClick={() => openSaved({ mode: 'list' })}>
      <SaveGlyph />
      {SITE.saves.count} {n}
    </button>
  )
}
