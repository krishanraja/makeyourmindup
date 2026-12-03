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

/** Holds the page still while a sheet is open, so a swipe on the sheet never scrolls the page behind it (3 Dec 2026:
 *  swiping down a card made the page scroll). Restores exactly what was there when the sheet closes. */
export function useScrollLock(active: boolean) {
  useEffect(() => {
    if (!active) return
    const html = document.documentElement, body = document.body
    const was = [html.style.overflow, body.style.overflow, body.style.overscrollBehavior]
    html.style.overflow = 'hidden'
    body.style.overflow = 'hidden'
    body.style.overscrollBehavior = 'none'
    return () => {
      html.style.overflow = was[0]
      body.style.overflow = was[1]
      body.style.overscrollBehavior = was[2]
    }
  }, [active])
}

export function useElastic(ref: RefObject<HTMLElement | null>, opts: Options) {
  const o = useRef(opts)
  o.current = opts
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let x0 = 0, y0 = 0, t0 = 0, lock: 'x' | 'y' | 'none' | null = null, dx = 0, dy = 0, fromHandle = false

    const scrolls = () => {
      const s = o.current.scroller?.() || null
      return !!s && s.scrollHeight - s.clientHeight >= 48
    }
    const at = () => {
      const s = o.current.scroller?.() || null
      if (!s || !scrolls()) return true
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
        // The sheet takes the drag only from its handle, towards its edge once its words are at their end, or when there
        // is nothing to scroll. A swipe the other way always reads on (3 Dec 2026: swiping up at the top of a story
        // stretched the card instead of scrolling it, so its last lines could not be reached).
        if (o.current.onSwipe && Math.abs(dx) > Math.abs(dy) * 1.2) lock = 'x'
        else if (Math.abs(dy) >= Math.abs(dx) && (fromHandle || (away > 0 && at()) || (away < 0 && !scrolls()))) lock = 'y'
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
