'use client'

import { useCallback, useMemo, useSyncExternalStore } from 'react'
import { KEY, read, type Own } from '@/lib/own-answers'

// The one place that touches the browser's storage, so two boxes on one page, and two tabs, always agree.
const told = new Set<() => void>()
const hear = (fn: () => void) => {
  const other = (e: StorageEvent) => { if (e.key === KEY || e.key === null) fn() }
  told.add(fn); addEventListener('storage', other)
  return () => { told.delete(fn); removeEventListener('storage', other) }
}
const stored = () => { try { return localStorage.getItem(KEY) } catch { return null } }

/** The reader's answers, and a way to change them that says whether the browser kept the change. */
export function useOwn(): [Own[], (change: (list: Own[]) => Own[]) => boolean] {
  const raw = useSyncExternalStore(hear, stored, () => null)
  const list = useMemo(() => read(raw), [raw])
  const change = useCallback((fn: (list: Own[]) => Own[]) => {
    try {
      const next = fn(read(stored()))
      if (next.length) localStorage.setItem(KEY, JSON.stringify(next))
      else localStorage.removeItem(KEY)
    } catch { return false }
    told.forEach(fn => fn())
    return true
  }, [])
  return [list, change]
}
