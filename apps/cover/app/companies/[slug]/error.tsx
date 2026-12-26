'use client'

import '@/components/edition/edition.css'
import '@/components/edition/discovery.css'

/** Shown only when the editions cannot be read and this page has never been drawn. */
export default function CompanyError() {
  return <div className="edition-page section-page evening"><main className="wrap section-body paper-page">
    <p className="section-empty">This page could not be read just now. <a href="">Try again</a> or <a href="/">read today’s edition</a>.</p>
  </main></div>
}
