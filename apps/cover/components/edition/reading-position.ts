// Only move a clipped reading point. The top line takes priority for a very tall title.
export function readingShift({ top, bottom }: Pick<DOMRect, 'top' | 'bottom'>, bar: number, height: number) {
  if (bottom <= top || height <= bar || (top >= bar && bottom <= height)) return 0
  const spare = height - bar - (bottom - top)
  return Math.round(top - bar - Math.max(0, Math.min(16, spare / 2)))
}

/** A dated link focuses the article. Its heading can be far below the opening photo.
 * Keep this point only while it is still the reader's focus. Never move focus on resize. */
export function watchReadingPosition() {
  const main = document.getElementById('today')
  if (!main) return
  const header = document.querySelector('.calm .c-head')
  const frame = () => [innerWidth, innerHeight, getComputedStyle(document.documentElement).fontSize].join('/')
  const events = new AbortController()
  const options = { signal: events.signal, passive: true }
  let target: Element | null = null
  let size = ''
  let pending = 0
  function release() {
    cancelAnimationFrame(pending)
    pending = 0
    target = null
  }
  function adjust() {
    pending = 0
    if (!target?.isConnected || innerWidth <= 760 || !target.getClientRects().length) return
    const offset = readingShift(target.getBoundingClientRect(), header?.getBoundingClientRect().bottom ?? 0, innerHeight)
    if (offset) window.scrollBy({ top: offset, behavior: 'instant' })
  }
  function follow() {
    release()
    const focus = document.activeElement
    const article = focus?.closest('article[id]')
    if (!article || !main?.contains(article)) return
    target = article === focus ? article.querySelector('h2, h3') : focus
    size = frame()
    pending = requestAnimationFrame(adjust)
  }
  function resize() {
    if (!target || size === frame()) return
    size = frame()
    if (!pending) pending = requestAnimationFrame(adjust)
  }
  // Browser scrollbars and assistive software can scroll without a wheel event.
  window.addEventListener('scroll', () => {
    if (!target || pending || size !== frame()) return
    const box = target.getBoundingClientRect()
    if (box.bottom <= 0 || box.top >= innerHeight) release()
  }, options)
  window.addEventListener('keydown', e => {
    if (['Home', 'End', 'PageUp', 'PageDown', 'ArrowUp', 'ArrowDown', ' '].includes(e.key)) release()
  }, options)
  window.addEventListener('wheel', e => { if (!e.ctrlKey) release() }, options)
  window.addEventListener('touchmove', release, options)
  window.addEventListener('pointerdown', release, options)
  document.addEventListener('focusin', follow, options)
  document.addEventListener('focusout', release, options)
  window.addEventListener('resize', resize, options)
  const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(resize)
  observer?.observe(main)
  follow()
  return () => {
    release()
    events.abort()
    observer?.disconnect()
  }
}
