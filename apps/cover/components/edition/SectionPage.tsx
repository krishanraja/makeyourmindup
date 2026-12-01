import type { ReactNode } from 'react'
import { type Crumb, breadcrumbs } from '@/lib/discovery'
import { StructuredData } from '../StructuredData'
import { EditionMotion } from './EditionMotion'
import { EditionLinks } from './EditionLinks'
import { Pac } from '../Pac'
import './edition.css'
import './discovery.css'

export function SectionPage({ title, crumb, children, ticker, nodes = [] }: {
  title: string; crumb?: Crumb; children: ReactNode; ticker?: ReactNode; nodes?: object[]
}) {
  return <div className="edition-page section-page evening">
    <EditionMotion light />
    {crumb && <StructuredData nodes={[breadcrumbs(crumb), ...nodes]} />}
    <header className="sp-head">
      <div className="sp-bar">
        <a className="sp-home" href="/" aria-label="Back to today's edition">
          <svg className="sp-back" viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3L5 8l5 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="sp-word" src="/hub/wordmark.svg" alt="Make Your Mind Up" width={207} height={20} />
        </a>
        <a className="sp-sub" href="/?subscribe" aria-label="Brain Food: Weekly Digest"><Pac /><span className="sp-sub-t">Brain Food: Weekly Digest</span></a>
      </div>
      {ticker}
    </header>
    <main className="wrap section-body">
      <h1>{title}</h1>
      {children}
    </main>
    <footer className="wrap"><EditionLinks /></footer>
  </div>
}
