'use client'

import { useEffect, useRef } from 'react'
import { SQUARE_DEFS } from '@/lib/square-mark'
import './splash.css'

/** The key the head script in app/layout.tsx reads: the splash shows on the first visit of each day only. */
export const SPLASH_KEY = 'mymu-splash'

/**
 * The splash (approved by Krish, 1 Dec 2026): ink rises inside the square mark, then "Brain Food, for visionaries
 * and creatives" soaks in beneath it, and the sheet lifts. It is server-rendered but hidden unless the head script
 * has put `splash-on` on <html>, so crawlers, readers without scripts and repeat visitors that day never see it.
 */
export function Splash() {
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const html = document.documentElement
    const el = root.current
    if (!el || !html.classList.contains('splash-on')) return
    try {
      localStorage.setItem(SPLASH_KEY, new Date().toISOString().slice(0, 10))
    } catch {}
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const back = el.querySelector<SVGPathElement>('.sp-back')!,
      front = el.querySelector<SVGPathElement>('.sp-front')!,
      pct = el.querySelector<HTMLSpanElement>('.sp-pct')!
    const box = { x: 26, y: 35, w: 645, h: 631 }
    const MIN = 2200
    let raf = 0,
      t0 = performance.now(),
      last = 0,
      state: 'count' | 'hold' | 'exit' = 'count',
      holdAt = 0,
      p = 0,
      L = 0,
      Lv = 0,
      amp = 0,
      ph = 0,
      u = 0,
      uv = 0,
      ready = false
    const wave = (level: number, a: number, phase: number, k: number) => {
      const x0 = box.x - 30,
        x1 = box.x + box.w + 30,
        n = 40,
        H = box.h
      const top = box.y + H + a * 1.2 - level * (H + a * 3.2)
      let d = ''
      for (let i = 0; i <= n; i++) {
        const x = x0 + ((x1 - x0) * i) / n,
          t = (x - box.x) / box.w
        const y = top + a * (Math.sin(t * 6.3 * k + phase) * 0.62 + Math.sin(t * 13.1 * k - phase * 1.37) * 0.38)
        d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1)
      }
      return d + `L${x1} ${box.y + H + 60}L${x0} ${box.y + H + 60}Z`
    }
    Promise.all([document.fonts?.ready, new Promise((r) => (document.readyState === 'complete' ? r(0) : addEventListener('load', r, { once: true })))]).then(() => (ready = true))
    const failsafe = setTimeout(() => (ready = true), 5000)
    el.classList.add('go')
    if (!reduced)
      el.querySelectorAll<SVGAnimateElement>('.sp-soak animate').forEach((a, i) => a.beginElementAt(0.45 + i * 0.28))
    const finish = () => {
      cancelAnimationFrame(raf)
      clearTimeout(failsafe)
      html.classList.remove('splash-on')
      html.style.overflow = ''
    }
    html.style.overflow = 'hidden'
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - (last || now)) / 1000)
      last = now
      if (state === 'count') {
        const time = Math.min(1, (now - t0) / MIN)
        const goal = ready ? (time < 1 ? time * (2 - time) : 1) : Math.min(0.9, time * (2 - time))
        p += Math.max(0, goal - p) * (1 - Math.exp(-dt * 3.4)) + (goal >= 1 ? dt * 0.4 : 0)
        if (goal >= 1 && p > 0.997) p = 1
      }
      for (let h = 0; h < dt; h += 1 / 120) {
        const s = Math.min(1 / 120, dt - h)
        if (reduced) {
          L = p
          Lv = 0
        } else {
          Lv += (70 * (p - L) - 9 * Lv) * s
          L += Lv * s
        }
      }
      amp += ((reduced ? 0 : box.h * 0.016 * (1 + Math.min(4, Math.abs(Lv) * 9))) - amp) * (1 - Math.exp(-dt * 5))
      ph += dt * (2.2 + Math.abs(Lv) * 10)
      const lv = Math.min(1.03, Math.max(0, L))
      back.setAttribute('d', wave(lv + 0.014, amp * 1.25, ph * 0.8 + 2.1, 0.8))
      front.setAttribute('d', wave(lv, amp, ph, 1))
      pct.textContent = String(Math.round(p * 100)).padStart(3, '0')
      el.setAttribute('aria-valuenow', String(Math.round(p * 100)))
      if (state === 'count' && p === 1 && L > 0.985 && Math.abs(Lv) < 0.35) {
        state = 'hold'
        holdAt = now
      } else if (state === 'hold' && now - holdAt > 1100) state = 'exit'
      if (state === 'exit') {
        for (let h = 0; h < dt; h += 1 / 120) {
          const s = Math.min(1 / 120, dt - h)
          uv += (-80 * (u - 1) - 18 * uv) * s
          u += uv * s
        }
        if (reduced) el.style.opacity = (1 - Math.min(1, u)).toFixed(3)
        else el.style.transform = `translate3d(0,${(-Math.max(0, u) * 102).toFixed(3)}%,0)`
        if (u > 0.992) return finish()
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    const skip = el.querySelector<HTMLButtonElement>('.sp-skip')!
    const onSkip = () => {
      p = 1
      L = 1
      state = 'exit'
    }
    skip.addEventListener('click', onSkip)
    return () => {
      skip.removeEventListener('click', onSkip)
      finish()
    }
  }, [])
  return (
    <div
      className="splash"
      ref={root}
      role="progressbar"
      aria-label="Loading today's edition"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={0}
    >
      <button className="sp-skip" type="button">
        Skip
      </button>
      <svg className="sp-mark" viewBox="0 0 700 700" aria-hidden="true" color="#F4EFE4" fill="#7EF0C0">
        <defs dangerouslySetInnerHTML={{ __html: SQUARE_DEFS }} />
        <defs>
          <filter id="sp-bleed" x="-5%" y="-10%" width="110%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency=".018 .05" numOctaves={2} seed={7} result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale={10} xChannelSelector="R" yChannelSelector="G" />
          </filter>
          <mask id="sp-rise" maskUnits="userSpaceOnUse" x={0} y={0} width={700} height={700}>
            <g filter="url(#sp-bleed)">
              <path className="sp-back" fill="#fff" fillOpacity={0.45} />
              <path className="sp-front" fill="#fff" />
            </g>
          </mask>
        </defs>
        <use href="#sq-three-h" x={26} y={35} width={645} height={631.237} color="rgba(244,239,228,.09)" fill="rgba(126,240,192,.12)" />
        <use href="#sq-three-h" x={26} y={35} width={645} height={631.237} color="#F4EFE4" fill="#7EF0C0" mask="url(#sp-rise)" />
      </svg>
      <svg width="0" height="0" className="sp-filters" aria-hidden="true">
        {[4, 9].map((seed, i) => (
          <filter key={seed} id={'sp-soak' + i} className="sp-soak" x="-10%" y="-30%" width="120%" height="160%">
            <feTurbulence type="fractalNoise" baseFrequency=".011 .026" numOctaves={2} seed={seed} result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale={0} xChannelSelector="R" yChannelSelector="G">
              <animate attributeName="scale" values="34;0" dur="1.15s" begin="indefinite" fill="freeze" calcMode="spline" keyTimes="0;1" keySplines=".22 1 .36 1" />
            </feDisplacementMap>
          </filter>
        ))}
      </svg>
      <div className="sp-copy">
        <p className="sp-bf" aria-label="Brain Food">
          <span className="w" style={{ '--i': 0 } as React.CSSProperties} aria-hidden="true">
            Brain
          </span>
          <span className="w it" style={{ '--i': 1 } as React.CSSProperties} aria-hidden="true">
            Food
          </span>
          <svg className="sp-stroke" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true">
            <path pathLength={1} d="M1 6.5 C 18 3.2, 34 8.6, 52 5.4 S 84 3.6, 99 5.8" />
          </svg>
        </p>
        <p className="sp-for" aria-label="for visionaries and creatives">
          {['for', 'visionaries', 'and', 'creatives'].map((w, i) => (
            <span className="line" key={w} aria-hidden="true">
              <span style={{ '--i': i } as React.CSSProperties}>{i % 2 ? <i>{w}</i> : w}</span>
            </span>
          ))}
        </p>
      </div>
      <span className="sp-pct" aria-hidden="true">
        000
      </span>
    </div>
  )
}
