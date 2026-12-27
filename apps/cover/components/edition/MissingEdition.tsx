'use client'

import { useLayoutEffect } from 'react'
import { notFound, useServerInsertedHTML } from 'next/navigation'

export function EditionRecovery() {
  // The document this page answers with is an error shell, whose <html> React draws afresh, so the theme the head's script
  // set on it is lost. Set it again by the same rule (app/layout.tsx).
  useLayoutEffect(() => {
    if (document.documentElement.dataset.theme) return
    let theme: string | null = null
    try { theme = localStorage.getItem('mymu-theme') } catch {}
    document.documentElement.dataset.theme = theme === 'light' || theme === 'dark' ? theme : matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
  }, [])
  return <p className="section-empty">
    We couldn’t find an Edition for this date. <a href="/editions">Choose another date</a> or <a href="/">read the latest Edition</a>.
  </p>
}

/** Next 15 sends an empty error shell until the not-found boundary hydrates.
 * Supply a small document as well, including when the scripts never arrive.
 * Next flushes head, then body chunks. check-mirrors tests that contract. */
export function MissingEdition() {
  let head = true, shown = false
  useServerInsertedHTML(() => {
    if (head) {
      head = false
      // It is laid over the page rather than in it, so nothing shifts when the full page takes its place.
      // The News Bill look with nothing loaded: butter, ink, and the headline face if the page's styles arrive.
      // Every size it uses is said here, so those styles change nothing when they do.
      return <style>{'body:has(.missing-edition){margin:0;background:#ffd84d;color:#0c1512}.missing-edition,.missing-edition *{box-sizing:border-box}.missing-edition img{display:block}.missing-edition a{color:inherit;font-weight:600;text-decoration-thickness:2px;text-underline-offset:.22em}.missing-edition .section-empty{border:0;padding:0;margin:0;max-width:none;font:inherit;letter-spacing:0;word-spacing:0}'}</style>
    }
    if (shown) return null
    shown = true
    return <main className="missing-edition" lang="en-GB" style={{ position: 'absolute', top: 0, left: 0, right: 0, maxWidth: '40rem', margin: 'auto', padding: '8vh 6vw', font: "470 19px/1.42 var(--font-text, Rockwell, Georgia, serif)" }}>
      <img src="/hub/wordmark-on-colour.svg" width={243} height={27} alt="Make Your Mind Up" />
      <h1 style={{ margin: '32px 0 20px', letterSpacing: 0, font: "400 clamp(3.25rem, 12vw, 6rem)/0.95 var(--font-head, Impact, 'Arial Narrow', sans-serif)", textTransform: 'uppercase' }}>Edition <br />not found</h1>
      <EditionRecovery />
    </main>
  })
  return notFound()
}
