'use client'

import { useEffect, useRef } from 'react'
import type { Desk, Snapshot } from '@/lib/hub'
import type { Story } from '@/lib/edition'
import { roomImage } from '@/lib/room-images'
import { Pac } from '../Pac'
import { Picture } from './Story'
import { DeskChips } from './MyDesks'
import './opener.css'

/**
 * The desktop opening (Krish, 2 Dec 2026: "D, with a better headline, with A in place once the user has scrolled past it",
 * then "Why can't we have D with todays 3, turn in to A?"). It opens on the question every piece answers, with today's
 * three beside it; as the reader scrolls, the introduction steps aside and the same three cards grow into the front page.
 * Same stories, same order: only the framing changes. Without scripts, with reduced motion or on a short screen it renders
 * the front page under the introduction, so nothing depends on the animation.
 */
export function Opener({
  three,
  snapshot,
  desk,
  select,
  dateLabel,
  picks = [desk],
  multi = false,
}: {
  three: Story[]
  snapshot: Snapshot
  desk: Desk
  select: (d: Desk) => void
  dateLabel: string
  /** The desks the reader holds ("all" when none). One unless My desks is on (lib/my-desks.ts). */
  picks?: Desk[]
  /** My desks is on: chips that hold up to three desks take the place of the one-desk picker. */
  multi?: boolean
}) {
  const run = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = run.current,
      st = stage.current
    if (!el || !st) return
    const ok = () =>
      matchMedia('(min-width: 1024px) and (min-height: 640px)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches
    const intro = st.querySelector<HTMLElement>('.op-intro')!
    const head = st.querySelector<HTMLElement>('.op-head')!
    const cards = [...st.querySelectorAll<HTMLElement>('.op-card')]
    const lerp = (a: number, b: number, t: number) => a + (b - a) * t
    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
    let frame = 0

    function layout() {
      frame = 0
      if (!ok()) {
        el!.classList.remove('op-live', 'op-short')
        for (const n of [intro, head, ...cards]) n.removeAttribute('style')
        return
      }
      el!.classList.add('op-live')
      el!.style.setProperty('--op-top', (document.querySelector('.calm-desktop .c-head') as HTMLElement | null)?.offsetHeight + 'px')
      const W = st!.clientWidth,
        H = st!.clientHeight
      const travel = Math.max(1, el!.offsetHeight - H)
      const t = ease(Math.min(1, Math.max(0, -el!.getBoundingClientRect().top / (travel * 0.75))))
      // D: the introduction on the left, the three stacked on the right
      const dw = W * 0.45,
        dx = W - dw,
        dh = Math.min(236, (H - 90) / 3),
        dy = (H - (dh * 3 + 28)) / 2
      // A: the lead full height on the left, the other two beside it under the heading
      const gap = 18,
        lw = ((W - gap) * 1.55) / 2.55,
        sw = W - gap - lw,
        top = 20,
        ah = H - 40
      // The heading takes the room its words need, measured at its width, so the cards below it never cover the
      // industry picker; on a short screen it drops its explanation first (2 Dec 2026: a card sat over the picker).
      head.style.width = sw - 8 + 'px'
      el!.classList.remove('op-short')
      let hh = head.offsetHeight + 6
      if ((ah - hh - gap * 2) / 2 < 150) {
        el!.classList.add('op-short')
        hh = head.offsetHeight + 6
      }
      const sh = (ah - hh - gap * 2) / 2
      const lead = Math.max(34, Math.min(52, W * 0.045))
      const D = [0, 1, 2].map((i) => ({ x: dx, y: dy + i * (dh + 14), w: dw, h: dh, f: 18 }))
      const A = [
        { x: 0, y: top, w: lw, h: ah, f: lead },
        { x: lw + gap, y: top + hh + gap, w: sw, h: sh, f: 22 },
        { x: lw + gap, y: top + hh + gap * 2 + sh, w: sw, h: sh, f: 22 },
      ]
      // A short screen leaves the stacked cards too little room for a question as well: they show it once they have grown.
      const roomy = dh >= 172 ? 1 : 0
      cards.forEach((c, i) => {
        const a = D[i],
          b = A[i]
        if (!a || !b) return
        c.style.left = lerp(a.x, b.x, t) + 'px'
        c.style.top = lerp(a.y, b.y, t) + 'px'
        c.style.width = lerp(a.w, b.w, t) + 'px'
        c.style.height = lerp(a.h, b.h, t) + 'px'
        c.style.setProperty('--f', lerp(a.f, b.f, t) + 'px')
        c.style.setProperty('--qf', (i === 0 ? lerp(13.5, 21, t) : 13.5) + 'px')
        const qo = i === 0 ? lerp(roomy, 1, t) : roomy * Math.max(0, 1 - t * 1.6)
        c.style.setProperty('--qo', String(qo))
        // A question that has faded out gives its lines back to the headline.
        c.classList.toggle('op-noq', qo === 0)
        // Stacked, every card starts its words at the same inset and keeps its headline to three lines across a wider
        // measure; grown, the lead takes its larger inset and room for four.
        c.style.setProperty('--tl', (i === 0 ? lerp(22, 40, t) : 22) + 'px')
        c.style.setProperty('--tb', (i === 0 ? lerp(20, 36, t) : 20) + 'px')
        c.style.setProperty('--hw', lerp(26, 17, t) + 'ch')
        c.style.setProperty('--hl', i === 0 && t > 0.5 ? '4' : '3')
        c.style.setProperty('--side', lerp(38, 0, t) + '%')
        c.style.setProperty('--sa', String(lerp(0.94, 0, t)))
        c.style.setProperty('--pad', (i === 0 ? lerp(dw * 0.16, 40, t) : lerp(dw * 0.16, 22, t)) + 'px')
        c.style.setProperty('--ql', i === 0 ? (t > 0.5 ? '4' : '2') : '2')
      })
      intro.style.opacity = String(Math.max(0, 1 - t * 1.8))
      intro.style.transform = `translateY(calc(-50% - ${t * 90}px))`
      intro.style.visibility = t > 0.6 ? 'hidden' : ''
      head.style.left = lw + gap + 4 + 'px'
      head.style.top = top + 'px'
      head.style.opacity = String(Math.max(0, (t - 0.55) / 0.45))
      head.style.visibility = t < 0.5 ? 'hidden' : ''
    }
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(layout)
    }
    layout()
    addEventListener('scroll', queue, { passive: true })
    addEventListener('resize', queue)
    return () => {
      removeEventListener('scroll', queue)
      removeEventListener('resize', queue)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [three.length])

  const room = (k: string) => snapshot.subsectors.find((r) => r.key === k)?.label || ''
  return (
    <section className="c-open op" ref={run} aria-labelledby="op-h">
      <div className="op-stage" ref={stage}>
        <div className="op-intro">
          <h1 id="op-h">
            Who gets paid when <span>AI makes the&nbsp;work?</span>
          </h1>
          <p>AI news for the creative industries, every morning. Three stories, each with a question to take into your day.</p>
          <div className="op-row">
            <a className="op-go" href={three[0] ? '#' + three[0].item.id : '#today'}>
              <Pac />
              Start reading
            </a>
            <a className="op-ghost" href="/why">
              Why us
            </a>
          </div>
        </div>
        <div className="op-head">
          <span className="op-k">{dateLabel}</span>
          <h2>Today&apos;s three stories</h2>
          <p>Each picked because it gives you an idea, another angle or a question to think about. We check the facts against the original source.</p>
          {multi ? (
            <DeskChips snapshot={snapshot} picks={picks} select={select} />
          ) : (
            <label className="c-for">
              <span>Industry</span>
              <select value={desk} onChange={(e) => select(e.target.value as Desk)} aria-label="Choose your industry">
                <option value="all">All industries</option>
                {snapshot.subsectors.map((r) => (
                  <option key={r.key} value={r.key}>
                    {r.label}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
        <div className="op-cards">
          {three.map((s, i) => (
            <a key={s.item.id} className={'op-card op-c' + (i + 1)} href={'#' + s.item.id}>
              <Picture src={s.art?.url || s.portrait?.url || roomImage(s.item.subsector)} fallback={roomImage(s.item.subsector)} priority={i === 0} large={i === 0} />
              <span className="op-t">
                <span className="op-n">
                  {i + 1} · {s.own?.label ?? room(s.item.subsector)}
                </span>
                <span className="op-h3">{s.item.headline}</span>
                {s.item.question && <span className="op-q">{s.item.question}</span>}
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
