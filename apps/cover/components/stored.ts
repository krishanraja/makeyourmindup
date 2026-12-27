'use client'

import { useCallback, useMemo, useSyncExternalStore } from 'react'

/** A list this browser keeps for its reader, under one key. Everything that shows or changes it goes through here, so two
 *  places on one page, and two tabs, always agree. */
export function stored<T>(key: string, read: (raw: string | null) => T[]) {
  const told = new Set<() => void>()
  const hear = (fn: () => void) => {
    const other = (e: StorageEvent) => { if (e.key === key || e.key === null) fn() }
    told.add(fn); addEventListener('storage', other)
    return () => { told.delete(fn); removeEventListener('storage', other) }
  }
  const now = () => { try { return localStorage.getItem(key) } catch { return null } }
  /** Changes the list, and says whether the browser kept the change. */
  const change = (fn: (list: T[]) => T[]): boolean => {
    try {
      const next = fn(read(now()))
      if (next.length) localStorage.setItem(key, JSON.stringify(next))
      else localStorage.removeItem(key)
    } catch { return false }
    told.forEach(fn => fn())
    return true
  }
  const use = (): [T[], typeof change] => {
    const raw = useSyncExternalStore(hear, now, () => null)
    return [useMemo(() => read(raw), [raw]), useCallback(change, [])]
  }
  return { use, change, list: () => read(now()) }
}
