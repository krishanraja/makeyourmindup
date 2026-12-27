import type { ReactNode } from 'react'
import { type Crumb, breadcrumbs } from '@/lib/discovery'
import { StructuredData } from '../StructuredData'
import { EditionLinks } from './EditionLinks'
import { Wordmark } from '../Wordmark'
import { BillTitle } from '../Bill'
import { BILL, billLines } from '@/lib/bill'
import { SITE } from '@/lib/content'
import './edition.css'
import './discovery.css'

/** The colour of the title band. The pages take the sheet colours in turn: butter unless the page says otherwise. */
type Paper = 'butter' | 'lilac' | 'mint' | 'coral'

/**
 * A page beside the edition, in the News Bill look (Ruling, Krish, 2026-12-25: this venture takes the look he approved
 * from pictures): a band of one sheet colour with the mark, Brain Food and the page's title in the headline face, then
 * the page's own paper, cream that turns to ink in dark, with everything on it as ruled rows. One mark a page.
 */
export function SectionPage({ title, phoneTitle, question = false, crumb, children, sheets, ticker, nodes = [], subscribeHref = '/?subscribe', paper = 'butter' }: {
  title: string; /** The phone's lines, when no break between words suits the name. */ phoneTitle?: string[]; /** The title is a whole question, so it runs in lines on a desk too. */ question?: boolean; crumb?: Crumb; children: ReactNode; /** Full-width sheets that hold the page's pictures, before anything is read. */ sheets?: ReactNode; ticker?: ReactNode; nodes?: object[]; subscribeHref?: string; paper?: Paper
}) {
  return <div className="edition-page section-page evening">
    {crumb && <StructuredData nodes={[breadcrumbs(crumb), ...nodes]} />}
    <header className={'sp-head paper paper-' + paper}>
      <div className="sp-bar">
        <a className="sp-home" href="/" aria-label="Back to the latest edition">
          <Wordmark className="sp-word" width={305} height={34} on="colour" />
        </a>
        <a className="sp-sub nb-link" href={subscribeHref} aria-label={SITE.brainFood.name}><span className="sp-sub-t">{SITE.brainFood.short}</span></a>
      </div>
      {ticker}
    </header>
    <main className="section-body">
      <div className={'sp-title paper paper-' + paper}>
        <h1>{question
          ? <BillTitle text={title} set={BILL.questionPhone} desk={BILL.question} runs={billLines(title, BILL.question).map(l => l.text)} />
          : <BillTitle text={title} set={BILL.titlePhone} desk={BILL.title} phone={phoneTitle} />}</h1>
      </div>
      {sheets}
      <div className="sp-rest paper-page">{children}</div>
    </main>
    <footer className="paper-page"><EditionLinks /></footer>
  </div>
}
