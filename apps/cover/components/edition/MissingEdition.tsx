'use client'

import { notFound, useServerInsertedHTML } from 'next/navigation'

export function EditionRecovery() {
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
      return <style>{'body:has(.missing-edition){margin:0;background:#0c1512;color:#f4efe4}.missing-edition a{color:#7ef0c0;text-underline-offset:3px}'}</style>
    }
    if (shown) return null
    shown = true
    return <main className="missing-edition" lang="en-GB" style={{ maxWidth: '32rem', margin: 'auto', padding: '10vh 6vw', font: '18px/1.55 system-ui' }}>
      <img src="/hub/wordmark.svg" width={178} height={20} alt="Make Your Mind Up" />
      <h1 style={{ font: 'bold clamp(2.25rem, 6vw, 3.5rem)/1.1 Georgia, serif' }}>Edition not found</h1>
      <EditionRecovery />
    </main>
  })
  return notFound()
}
