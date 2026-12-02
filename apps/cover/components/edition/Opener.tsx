'use client'

import { useEffect, useRef } from 'react'
import type { Desk, Snapshot } from '@/lib/hub'
import type { Story } from '@/lib/edition'
import { roomImage } from '@/lib/room-images'
import { Pac } from '../Pac'
import { Picture } from './Story'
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
}: {
  three: Story[]
  snapshot: Snapshot
  desk: Desk
  select: (d: Desk) => void
  dateLabel: string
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
    const sum = (a: number[]) => a.reduce((x, y) => x + y, 0)
    // The heading's own height at the width it gets, so the industry picker never sits on the second card (the same
    // fix as the stacked cards: measured, never a fixed share of the screen).
    const headFits = (w: number, ah: number) => {
      head.style.width = w + 'px'
      return Math.min(Math.max(120, Math.ceil(head.offsetHeight) + 4), ah * 0.45)
    }
    // The height each card's words need in the stacked place: the card set to that width and face, its words measured.
    const fit = (w: number, f: number, q: number) =>
      cards.map((c) => {
        const t = c.querySelector<HTMLElement>('.op-t')
        if (!t) return 200
        c.style.width = w + 'px'
        c.style.setProperty('--f', f + 'px')
        c.style.setProperty('--qf', '14px')
        c.style.setProperty('--ql', String(q))
        c.style.setProperty('--pad', w * 0.16 + 'px')
        c.style.setProperty('--tl', '22px')
        return Math.max(170, Math.ceil(t.offsetHeight) + 20 + 22)
      })

    function layout() {
      frame = 0
      if (!ok()) {
        el!.classList.remove('op-live')
        for (const n of [intro, head, ...cards]) n.removeAttribute('style')
        return
      }
      el!.classList.add('op-live')
      el!.style.setProperty('--op-top', (document.querySelector('.calm-desktop .c-head') as HTMLElement | null)?.offsetHeight + 'px')
      const W = st!.clientWidth,
        H = st!.clientHeight
      const travel = Math.max(1, el!.offsetHeight - H)
      const t = ease(Math.min(1, Math.max(0, -el!.getBoundingClientRect().top / (travel * 0.75))))
      // D: the introduction on the left, the three stacked on the right. Each card is as tall as its words need, so a
      // four-line headline never pushes its label out of the top of the card (Krish, 2 Dec 2026: "The top card is not
      // spaced correctly"); on a short screen the stacked cards first take a smaller face, then a one-line question.
      const dw = W * 0.45,
        dx = W - dw,
        gapD = 14
      let df = 18,
        dq = 2
      let dhs = fit(dw, df, dq)
      const room = H - 32
      if (sum(dhs) + gapD * 2 > room) dhs = fit(dw, (df = 16), dq)
      if (sum(dhs) + gapD * 2 > room) dhs = fit(dw, df, (dq = 1))
      const dy = Math.max(16, (H - (sum(dhs) + gapD * 2)) / 2)
      const dTops = dhs.map((_, i) => dy + dhs.slice(0, i).reduce((a, b) => a + b, 0) + i * gapD)
      // A: the lead full height on the left, the other two beside it under the heading
      const gap = 18,
        lw = ((W - gap) * 1.55) / 2.55,
        sw = W - gap - lw,
        top = 20,
        ah = H - 40,
        hh = headFits(sw - 8, ah),
        sh = (ah - hh - gap * 2) / 2
      const lead = Math.max(34, Math.min(52, W * 0.045))
      const D = [0, 1, 2].map((i) => ({ x: dx, y: dTops[i] ?? dy, w: dw, h: dhs[i] ?? 0, f: df }))
      const A = [
        { x: 0, y: top, w: lw, h: ah, f: lead },
        { x: lw + gap, y: top + hh + gap, w: sw, h: sh, f: 22 },
        { x: lw + gap, y: top + hh + gap * 2 + sh, w: sw, h: sh, f: 22 },
      ]
      cards.forEach((c, i) => {
        const a = D[i],
          b = A[i]
        if (!a || !b) return
        c.style.left = lerp(a.x, b.x, t) + 'px'
        c.style.top = lerp(a.y, b.y, t) + 'px'
        c.style.width = lerp(a.w, b.w, t) + 'px'
        c.style.height = lerp(a.h, b.h, t) + 'px'
        c.style.setProperty('--f', lerp(a.f, b.f, t) + 'px')
        c.style.setProperty('--qf', (i === 0 ? lerp(14, 21, t) : 14) + 'px')
        c.style.setProperty('--qo', String(i === 0 ? 1 : Math.max(0, 1 - t * 1.6)))
        c.style.setProperty('--side', lerp(38, 0, t) + '%')
        c.style.setProperty('--sa', String(lerp(0.94, 0, t)))
        c.style.setProperty('--pad', (i === 0 ? lerp(dw * 0.16, 40, t) : lerp(dw * 0.16, 22, t)) + 'px')
        c.style.setProperty('--ql', t > 0.5 ? (i === 0 ? '4' : '2') : String(dq))
        c.style.setProperty('--tl', (i === 0 ? lerp(22, 40, t) : 22) + 'px')
        c.style.setProperty('--tb', (i === 0 ? lerp(20, 36, t) : 20) + 'px')
      })
      intro.style.opacity = String(Math.max(0, 1 - t * 1.8))
      intro.style.transform = `translateY(calc(-50% - ${t * 90}px))`
      intro.style.visibility = t > 0.6 ? 'hidden' : ''
      head.style.left = lw + gap + 4 + 'px'
      head.style.top = top + 'px'
      head.style.width = sw - 8 + 'px'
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
            Who gets paid when <span>AI makes the work?</span>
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
          <label className="c-for">
            <span>For</span>
            <select value={desk} onChange={(e) => select(e.target.value as Desk)} aria-label="Choose your industry">
              <option value="all">All industries</option>
              {snapshot.subsectors.map((r) => (
                <option key={r.key} value={r.key}>
                  {r.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="op-cards">
          {three.map((s, i) => (
            <a key={s.item.id} className={'op-card op-c' + (i + 1)} href={'#' + s.item.id}>
              <Picture src={s.art?.url || s.portrait?.url || roomImage(s.item.subsector)} fallback={roomImage(s.item.subsector)} priority={i === 0} large={i === 0} />
              <span className="op-t">
                <span className="op-n">
                  {i + 1} · {room(s.item.subsector)}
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
