'use client'

import { useLayoutEffect, type RefObject } from 'react'

const controls = 'a[href], button, input, select, textarea, [tabindex]'
const visible = (el: HTMLElement) => el.getClientRects().length > 0 &&
  !el.closest('[inert], [aria-hidden="true"]') && getComputedStyle(el).visibility === 'visible'

/** Shared by the card, menu, Overview and subscription sheets. Each sheet keeps
 * its own motion, dismiss gesture and backdrop. Only the visible one owns focus. */
export function useDialog(
  ref: RefObject<HTMLElement | null>,
  active: boolean,
  close: () => void,
  fallback: string,
) {
  useLayoutEffect(() => {
    const panel = ref.current
    if (!active || !panel) return
    const opener = document.activeElement
    const replacement = opener instanceof HTMLElement ? opener.dataset.returnFocus : undefined
    const outside: HTMLElement[] = []
    for (let node: HTMLElement = panel; node.parentElement && node !== document.body; node = node.parentElement) {
      for (const sibling of node.parentElement.children) {
        if (sibling === node || !(sibling instanceof HTMLElement) || sibling.inert ||
            sibling.matches('script, style, link, [data-scrim]')) continue
        sibling.inert = true
        outside.push(sibling)
      }
    }
    const focusable = () => Array.from(panel.querySelectorAll<HTMLElement>(controls))
      .filter(el => el.tabIndex >= 0 && !el.matches(':disabled') && visible(el))
    panel.scrollTop = 0
    const focusFirst = () => {
      const first = panel.querySelector<HTMLElement>('[data-first]') || focusable()[0]
      first?.focus({ preventScroll: true })
      // Large text can push a preferred field below a short sheet. Reveal
      // its focus ring inside the sheet, keeping the page behind it still.
      if (first && panel.scrollHeight > panel.clientHeight) {
        const below = first.getBoundingClientRect().bottom - panel.getBoundingClientRect().bottom
        if (below > -8) panel.scrollTop += below + 12
      }
    }
    focusFirst()
    // WebKit can finish making the children visible a frame after the sheet.
    const frame = requestAnimationFrame(() => {
      if (!panel.contains(document.activeElement)) focusFirst()
    })
    const key = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.isComposing) {
        event.preventDefault()
        close()
      }
      if (event.key !== 'Tab') return
      const items = focusable()
      const index = items.indexOf(document.activeElement as HTMLElement)
      event.preventDefault()
      if (!items.length) return
      const active = document.activeElement
      if (index < 0 && active && panel.contains(active)) {
        // A result message can receive focus without being in the Tab order.
        const order = event.shiftKey ? [...items].reverse() : items
        const direction = event.shiftKey ? Node.DOCUMENT_POSITION_PRECEDING : Node.DOCUMENT_POSITION_FOLLOWING
        const next = order.find(el => active.compareDocumentPosition(el) & direction)
        if (next) { next.focus(); return }
      }
      const next = index < 0 ? (event.shiftKey ? items.length - 1 : 0) :
        (index + (event.shiftKey ? -1 : 1) + items.length) % items.length
      items[next].focus()
    }
    document.addEventListener('keydown', key)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('keydown', key)
      for (const node of outside) node.inert = false
      // React may restore the previous focus during the DOM commit. Return it
      // only after that commit, and never steal it from a replacement sheet.
      queueMicrotask(() => {
        if (document.querySelector('[role="dialog"][aria-modal="true"]:not([aria-hidden="true"])')) return
        // A resumed form can replace its own opener with a field or receipt.
        const firstVisible = (selector: string) => Array.from(document.querySelectorAll<HTMLElement>(selector)).find(visible)
        const target = opener instanceof HTMLElement && opener !== document.body && visible(opener)
          ? opener : (replacement && firstVisible(replacement)) || firstVisible(fallback)
        target?.focus({ preventScroll: true })
      })
    }
  }, [ref, active, close, fallback])
}
