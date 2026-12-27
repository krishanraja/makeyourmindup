'use client'

import React, { createContext, lazy, Suspense, useContext, useEffect, useState, type ReactNode } from 'react'
import { useMounted } from '@/components/useMounted'
import { useUntil } from '@/components/useUntil'
import type { Asks } from '@/lib/own-answers'

// Only a page whose boxes are on ever loads the box and its styles. If they cannot be loaded, the story stands without.
const Box = lazy(() => import('./Box').catch(() => ({ default: () => null })))
/** The closed box's own space, there from the first paint. The box itself comes a moment later, and without this it pushed
 *  every story below it down the page, under the thumb of a reader already on the way to one. */
const room = <div style={{ height: 48, marginTop: 16 }} />
const Page = createContext<{ until: number; asks: Asks; token: string }>({ until: 0, asks: {}, token: '' })

/** The questions on this page, and the moment the boxes switch off by themselves: seven days after the last Brain Food. */
export function OwnAnswers({ until, asks, token, children }: { until: number; asks: Asks; token: string; children: ReactNode }) {
  return <Page.Provider value={{ until, asks, token }}>{children}</Page.Provider>
}

/** The box under a story's question. It only keeps its space until the page is awake, because only this browser knows
 *  whether the reader has answered, and it draws nothing at all where the page was not given the question. */
export function OwnAnswer({ id }: { id: string }) {
  const { until, asks, token } = useContext(Page)
  const awake = useMounted(), on = useUntil(until) && awake && id in asks
  // A box already on the screen stays until the page is left: the deadline must not take a reader's words from under them.
  const [drawn, setDrawn] = useState(false)
  useEffect(() => { if (on) setDrawn(true) }, [on])
  // The phone's story card is one place that shows one story after another, so each story has a box of its own.
  if (!(id in asks) || (awake && !on && !drawn)) return null
  return awake ? <Suspense fallback={room}><Box key={id} id={id} asks={asks} token={token} /></Suspense> : room
}
