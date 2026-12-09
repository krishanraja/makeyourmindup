'use client'

import { useEffect, useRef, useState } from 'react'
import type { Desk, Sector, Snapshot } from '@/lib/hub'
import type { AskItem, Story } from '@/lib/edition'
import { desks } from '@/lib/desks'
import {
  MAX_DESKS,
  MY_DESKS,
  askSrc,
  deskFeedPath,
  deskSetSrc,
  deskSignupSrc,
  loadDesks,
  saveDesks,
  toggleDesk,
} from '@/lib/my-desks'
import { countEvent } from '../TallyBeacon'
import { Ask, Listen } from './Reading'
import { SubscribeForm } from './Subscribe'
import './calm.css'
import './desks.css'

// My desks (Build 6, lib/my-desks.ts). Everything here is drawn only while NEXT_PUBLIC_MY_DESKS is 1: the pages that
// mount these components check myDesksOn() first.

/** Count how many desks a reader holds, once their choice has settled: a reader pressing three chips in a row is one
 *  desk_set, and the same number twice in one visit is counted once. */
export function useDeskSetCount() {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null),
    last = useRef<number | null>(null)
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current)
  }, [])
  return (n: number) => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      if (last.current === n) return
      last.current = n
      countEvent('desk_set', deskSetSrc(n))
    }, 3000)
  }
}

/** The desktop opening's picker with My desks on: chips, up to three held at once, "All industries" clears them. */
export function DeskChips({ snapshot, picks, select }: { snapshot: Snapshot; picks: Desk[]; select: (d: Desk) => void }) {
  return (
    <div className="md-pick">
      <div className="md-chips" role="group" aria-label={MY_DESKS.pick}>
        {[{ key: 'all', label: MY_DESKS.all }, ...snapshot.subsectors].map((r) => {
          const on = picks.includes(r.key as Desk)
          return (
            <button key={r.key} type="button" className={'md-chip' + (on ? '' : ' off')} aria-pressed={on} onClick={() => select(r.key as Desk)}>
              <i aria-hidden="true" />
              {r.label}
            </button>
          )
        })}
      </div>
      <p className="md-note">{MY_DESKS.pickNote}</p>
    </div>
  )
}

/** Listen to today's three and Ask about this week, under the three on the front page. */
export function DeskTools({ three, dateLabel, week, fixture }: { three: Story[]; dateLabel: string; week: readonly AskItem[]; fixture: boolean }) {
  return (
    <section className="md-tools" aria-label={MY_DESKS.ask.heading}>
      <div className="md-listen">
        <Listen stories={three} edition={dateLabel} />
      </div>
      {week.length > 0 && (
        <Ask items={week} desk="all" label="" fixture={fixture} scope="week" onAsked={(answered) => countEvent('ask_answered', askSrc(answered))} />
      )}
    </section>
  )
}

/** Follow this desk, on a desk page: add it to my desks, its own feed, and Brain Food with the sign-up counted as
 *  src=desk-<slug>. */
export function FollowDesk({ desk }: { desk: Sector }) {
  const [list, setList] = useState<Sector[] | null>(null)
  const count = useDeskSetCount()
  useEffect(() => {
    try {
      setList(loadDesks(localStorage))
    } catch {
      setList([])
    }
  }, [])
  const f = MY_DESKS.follow
  const held = list?.includes(desk) ?? false
  const full = !held && (list?.length ?? 0) >= MAX_DESKS
  function press() {
    if (!list) return
    const next = toggleDesk(list, desk)
    setList(next)
    try {
      saveDesks(localStorage, next)
    } catch {}
    count(next.length)
  }
  return (
    <section className="calm md-follow" aria-labelledby="md-follow-h">
      <div className="c-done">
        <div>
          <h2 id="md-follow-h">{f.heading}</h2>
          {list && (full ? (
            <p>{f.full}</p>
          ) : (
            <p>
              <button type="button" className="md-add" aria-pressed={held} onClick={press}>
                {held ? f.added : f.add}
              </button>
            </p>
          ))}
          <p>
            <a className="md-feed" href={deskFeedPath(desk)} type="application/rss+xml">
              {f.feed}
            </a>
            <br />
            {f.feedNote.replace('{subject}', desks[desk].subject)}
          </p>
        </div>
        <div>
          <p>{f.email}</p>
          <SubscribeForm src={deskSignupSrc(desk)} />
        </div>
      </div>
    </section>
  )
}
