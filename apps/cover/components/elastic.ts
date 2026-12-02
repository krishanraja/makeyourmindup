'use client'

import { useEffect, useRef, type RefObject } from 'react'

/** Elastic sheets for clumsy thumbs (Krish, 2 Dec 2026: "all card experiences need to be more stretchy and elastic and
 *  easier to use clumsily"). A sheet follows the finger anywhere on it, not only on its handle: drag it towards the edge
 *  it came from and it goes, drag it the other way and it stretches and springs back. A story card also swipes sideways
 *  to the next or previous story. A short flick counts as much as a long drag. */
type Options = {
  /** The edge the sheet slides in from, so dragging back towards it dismisses. */
  edge: 'bottom' | 'top'
  open: boolean
  onDismiss: () => void
  /** The scrolling part inside the sheet; a drag only takes over when it is already at its end. */
  scroller?: () => HTMLElement | null
  /** Sideways swipe: return true when there is a story that way, after moving to it. */
  onSwipe?: (dir: 1 | -1) => boolean
  canSwipe?: (dir: 1 | -1) => boolean
}

const SPRING = 'transform 0.55s cubic-bezier(0.34, 1.56, 0.64, 1)'
const rubber = (d: number) => Math.sign(d) * 60 * (1 - 1 / (Math.abs(d) / 160 + 1))

export function useElastic(ref: RefObject<HTMLElement | null>, opts: Options) {
  const o = useRef(opts)
  o.current = opts
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let x0 = 0, y0 = 0, t0 = 0, lock: 'x' | 'y' | 'none' | null = null, dx = 0, dy = 0, fromHandle = false

    const at = () => {
      const s = o.current.scroller?.() || null
      if (!s || s.scrollHeight - s.clientHeight < 48) return true
      return o.current.edge === 'bottom' ? s.scrollTop <= 0 : s.scrollTop + s.clientHeight >= s.scrollHeight - 1
    }
    const set = (x: number, y: number) => {
      el.style.transform = x || y ? `translate3d(${x}px, ${y}px, 0)` : ''
    }
    const start = (e: TouchEvent) => {
      if (!o.current.open || e.touches.length > 1) return
      const target = e.target as Element
      if (target.closest('input, textarea, select, .k-chips, .g-seg')) return
      x0 = e.touches[0].clientX
      y0 = e.touches[0].clientY
      t0 = performance.now()
      lock = null
      dx = dy = 0
      fromHandle = !!target.closest('.k-grab, .k-top-bar, .g-head, .g-grab')
      el.style.transition = 'none'
    }
    const move = (e: TouchEvent) => {
      if (lock === 'none' || !o.current.open) return
      dx = e.touches[0].clientX - x0
      dy = e.touches[0].clientY - y0
      const away = o.current.edge === 'bottom' ? dy : -dy
      if (lock === null) {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return
        if (o.current.onSwipe && Math.abs(dx) > Math.abs(dy) * 1.2) lock = 'x'
        else if (Math.abs(dy) >= Math.abs(dx) && (fromHandle || at())) lock = 'y'
        else lock = 'none'
        if (lock === 'none') return
      }
      if (e.cancelable) e.preventDefault()
      if (lock === 'y') {
        // towards the edge: follows the finger; the other way: stretches and resists
        const y = away > 0 ? dy : rubber(dy)
        set(0, y)
      } else {
        const dir: 1 | -1 = dx < 0 ? 1 : -1
        const free = o.current.canSwipe?.(dir) ?? false
        set(free ? dx * 0.9 : rubber(dx), 0)
      }
    }
    const end = () => {
      if (lock === null || lock === 'none') {
        el.style.transition = ''
        lock = null
        return
      }
      const dt = Math.max(1, performance.now() - t0)
      if (lock === 'y') {
        const away = o.current.edge === 'bottom' ? dy : -dy
        if (away > 110 || (away > 30 && away / dt > 0.5)) {
          el.style.transition = 'transform 0.28s cubic-bezier(0.4, 0, 1, 1)'
          set(0, o.current.edge === 'bottom' ? el.offsetHeight : -el.offsetHeight)
          setTimeout(() => {
            o.current.onDismiss()
            el.style.transition = ''
            set(0, 0)
          }, 260)
        } else {
          el.style.transition = SPRING
          set(0, 0)
          setTimeout(() => (el.style.transition = ''), 560)
        }
      } else {
        const dir: 1 | -1 = dx < 0 ? 1 : -1
        const free = o.current.canSwipe?.(dir) ?? false
        if (free && (Math.abs(dx) > 70 || (Math.abs(dx) > 24 && Math.abs(dx) / dt > 0.45))) {
          const w = el.offsetWidth
          el.style.transition = 'transform 0.2s cubic-bezier(0.4, 0, 1, 1)'
          set(-dir * w, 0)
          setTimeout(() => {
            o.current.onSwipe?.(dir)
            el.style.transition = 'none'
            set(dir * w * 0.35, 0)
            requestAnimationFrame(() =>
              requestAnimationFrame(() => {
                el.style.transition = SPRING
                set(0, 0)
                setTimeout(() => (el.style.transition = ''), 560)
              }),
            )
          }, 190)
        } else {
          el.style.transition = SPRING
          set(0, 0)
          setTimeout(() => (el.style.transition = ''), 560)
        }
      }
      lock = null
    }
    el.addEventListener('touchstart', start, { passive: true })
    el.addEventListener('touchmove', move, { passive: false })
    el.addEventListener('touchend', end)
    el.addEventListener('touchcancel', end)
    return () => {
      el.removeEventListener('touchstart', start)
      el.removeEventListener('touchmove', move)
      el.removeEventListener('touchend', end)
      el.removeEventListener('touchcancel', end)
    }
  }, [ref])
}
