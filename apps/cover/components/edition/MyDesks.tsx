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
  deskSetToSend,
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

/** Count how many desks a reader holds, once per visit that changed them: the number they left with is sent when the
 *  page is hidden (lib/my-desks.ts deskSetToSend), so a reader pressing three chips on the way to three desks is one
 *  desk_set, not three, and the share of setters holding two or more is a share of visits, not of presses. */
export function useDeskSetCount() {
  const pending = useRef<number | null>(null),
    sent = useRef<number | null>(null)
  useEffect(() => {
    const send = () => {
      const n = deskSetToSend(pending.current, sent.current)
      if (n === null) return
      sent.current = n
      countEvent('desk_set', deskSetSrc(n))
    }
    const hidden = () => {
      if (document.visibilityState === 'hidden') send()
    }
    document.addEventListener('visibilitychange', hidden)
    window.addEventListener('pagehide', send)
    return () => {
      document.removeEventListener('visibilitychange', hidden)
      window.removeEventListener('pagehide', send)
    }
  }, [])
  return (n: number) => {
    pending.current = n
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
            <button key={r.key} type="button" className={'md-chip' + (on ? '' : ' off')} data-desk={r.key} aria-pressed={on} onClick={() => select(r.key as Desk)}>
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
