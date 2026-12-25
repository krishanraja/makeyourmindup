import Link from 'next/link'
import { SITE } from '@/lib/content'
import { fill } from '@/lib/legal'
import { Footer } from './Footer'

type Section = { heading: string; body: string[] }

/** The terms and privacy pages share one plain layout in the News Bill look (Ruling, Krish, 2026-12-25): the page's own
 *  paper, the title in the headline face, headings in the text face. The mark is in the footer, the one on the page. */
export function LegalPage({ title, lead, sections }: { title: string; lead: string[]; sections: Section[] }) {
  const t = SITE.legal
  return (
    <>
      <main className="util paper-page">
        <div className="util-in">
          <Link href="/" className="nb-link inline-flex min-h-[44px] items-center">
            {SITE.a11y.masthead}
          </Link>
          <h1 className="display mt-6 text-[clamp(3.25rem,10vw,8rem)]">{title}</h1>
          <p className="mono-label mt-4">{t.updated}</p>
          <div className="mt-10 max-w-2xl space-y-10 text-lg leading-relaxed">
            <section>
              <h2 className="util-h">{t.who}</h2>
              {lead.map(p => (
                <p key={p} className="mt-3 [text-wrap:pretty]">
                  {fill(p)}
                </p>
              ))}
            </section>
            {sections.map(s => (
              <section key={s.heading}>
                <h2 className="util-h">{s.heading}</h2>
                {s.body.map(p => (
                  <p key={p} className="mt-3 [text-wrap:pretty]">
                    {fill(p)}
                  </p>
                ))}
              </section>
            ))}
          </div>
        </div>
      </main>
      <Footer onCover={false} />
    </>
  )
}
