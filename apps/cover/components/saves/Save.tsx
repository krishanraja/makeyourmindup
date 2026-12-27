'use client'

import React, { useState } from 'react'
import { sendTally } from '@/components/TallyBeacon'
import { useMounted } from '@/components/useMounted'
import copy from '@/content/saves.json'
import { addSave, dropSave, isSaved, type Saveable } from '@/lib/saves'
import { useSaves } from './store'

const COPY = copy.button
/** Save, on a story, a piece, a company or a number. Pressed, it says Saved and shows the way to the list; pressed again
 *  it takes the save back. It keeps its space but stays unseen until the page is awake, so nobody presses a dead button.
 *  `place` names where it stands, for the count of saves: a count and nothing about the reader. */
export function Save({ it, place }: { it: Saveable | null | undefined; place: 'three' | 'card' | 'list' | 'week' | 'piece' | 'company' | 'number' }) {
  const awake = useMounted(), [list, change] = useSaves(), [pressed, setPressed] = useState<'kept' | 'failed' | null>(null)
  if (!it) return null
  const on = awake && isSaved(list, it.id)
  const press = () => {
    if (on) { setPressed(change(l => dropSave(l, it.id)) ? null : 'failed'); return }
    let there = false
    const kept = change(l => { const next = addSave(l, it, Date.now()); there = isSaved(next, it.id); return next })
    setPressed(kept && there ? 'kept' : 'failed')
    if (kept && there) sendTally('save', undefined, 'keep-' + place)
  }
  return <p className="sv" style={awake ? undefined : { visibility: 'hidden' }}>
    <button type="button" aria-pressed={on} onClick={press}><Mark />{on ? COPY.saved : COPY.save}<span className="sr">: {it.title}</span></button>
    {pressed === 'kept' && on && <a href="/saved">{COPY.all}</a>}
    <span className={pressed === 'failed' ? undefined : 'sr'} role="status">{pressed === 'failed' ? COPY.failed : ''}</span>
  </p>
}

/** The publication's own mark: two halves, one of them filled when the thing is saved. */
export function Mark() {
  return <svg className="sv-mark" viewBox="12 17 88 86" width="20" height="20" aria-hidden="true"><path d="M50 17a38 38 0 0 0 0 76z" /><path className="half" d="M62 27a38 38 0 0 1 0 76z" /></svg>
}
