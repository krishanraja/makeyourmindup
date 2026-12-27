import Link from 'next/link'
import { SITE } from '@/lib/content'
import { fill } from '@/lib/legal'
import { BillTitle } from './Bill'
import { BILL } from '@/lib/bill'
import { Footer } from './Footer'

type Section = { heading: string; body: string[] }

/** The terms and privacy pages share one layout in the News Bill look (Ruling, Krish, 2026-12-25): the title on a lilac
 *  band in the headline face, then the page's own paper with each part as a ruled row, its name on the left and its
 *  words on the right (on a phone, one above the other). The mark is in the footer, the one on the page. */
export function LegalPage({ title, lead, sections, updated }: { title: string; lead: string[]; sections: Section[]; /** This page's own date, when it changed apart from the other. */ updated?: string }) {
  const t = SITE.legal
  return (
    <>
      <main className="util">
        <div className="util-band paper paper-lilac">
          <Link href="/" className="nb-link inline-flex min-h-[44px] items-center">
            {SITE.a11y.masthead}
          </Link>
          <h1><BillTitle text={title} set={BILL.titlePhone} desk={BILL.title} /></h1>
          <p className="mono-label">{updated ?? t.updated}</p>
        </div>
        <div className="util-in util-rows paper-page">
          <section>
            <h2 className="util-h">{t.who}</h2>
            <div>{lead.map(p => <p key={p}>{fill(p)}</p>)}</div>
          </section>
          {sections.map(s => (
            <section key={s.heading}>
              <h2 className="util-h">{s.heading}</h2>
              <div>{s.body.map(p => <p key={p}>{fill(p)}</p>)}</div>
            </section>
          ))}
        </div>
      </main>
      <Footer onCover={false} />
    </>
  )
}
