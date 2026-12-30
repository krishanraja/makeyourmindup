import { pageMeta, breadcrumbs, publication } from '@/lib/discovery'
import { StructuredData } from '@/components/StructuredData'
import type { Metadata } from 'next'
import Link from 'next/link'
import { cookies } from 'next/headers'
import { BillTitle } from '@/components/Bill'
import { Footer } from '@/components/Footer'
import { BILL } from '@/lib/bill'
import { CONFIG, SITE } from '@/lib/content'
import { configuredCode, COOKIE, isMember, MEMBERS, safePieces } from '@/lib/members'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  ...pageMeta('/members', `${MEMBERS.meta.title} | ${publication}`, MEMBERS.meta.description),
  robots: { index: false, follow: false },
  alternates: { canonical: '/members' },
}

export default async function Members({ searchParams }: { searchParams: Promise<{ wrong?: string }> }) {
  const code = configuredCode()
  const member = isMember((await cookies()).get(COOKIE)?.value, code)
  const wrong = (await searchParams).wrong === '1'
  const pieces = safePieces(MEMBERS.pieces)
  return (
    <>
      <StructuredData nodes={[breadcrumbs({ name: MEMBERS.meta.title, path: '/members' })]} />
      <main className="members util">
        <div className="util-band paper paper-mint">
          <Link href="/" className="nb-link inline-flex min-h-[44px] items-center">
            {SITE.a11y.masthead}
          </Link>
          <h1><BillTitle text={MEMBERS.title} set={BILL.titlePhone} desk={BILL.title} /></h1>
        </div>
        <div className="util-in paper-page">
          <p className="util-lead">{MEMBERS.lead}</p>

          {!code && <p className="util-lead mt-4">{MEMBERS.closed}</p>}

          {!member && (
            <div className="util-two">
              {code && (
                <form method="post" action="/members/unlock">
                  <label htmlFor="code" className="util-label">{MEMBERS.form.label}</label>
                  <div className="util-join">
                    <input
                      id="code" name="code" type="password" required autoComplete="off"
                      className="util-field"
                      aria-invalid={wrong || undefined}
                      aria-describedby={wrong ? 'code-error code-hint' : 'code-hint'}
                    />
                    <button type="submit" className="nb-btn">
                      {MEMBERS.form.button}
                    </button>
                  </div>
                  {wrong && <p id="code-error" role="alert" className="mt-3 font-semibold">{MEMBERS.form.wrong}</p>}
                  <p id="code-hint" className="util-hint">{MEMBERS.form.hint}</p>
                </form>
              )}
              <div className="util-aside">
                <details className="member-help">
                  <summary>No welcome email?</summary>
                  <p>{MEMBERS.recovery}</p>
                  <a className="inline-flex min-h-[44px] items-center" href={CONFIG.substackUrl + '/about'} rel="noreferrer">
                    {MEMBERS.recoveryLink}
                  </a>
                </details>
                {code && !wrong && <p className="util-plans"><a href={MEMBERS.upgrade.href}>{MEMBERS.upgrade.text}</a></p>}
              </div>
            </div>
          )}

          {code && member && (
            <div className="util-rows mt-12">
              {pieces.length === 0 && <p>{MEMBERS.empty}</p>}
              {pieces.map(p => (
                <section key={p.url}>
                  <h2 className="util-h"><a href={p.url}>{p.title}</a></h2>
                  <ul>
                    {p.files.map(f => (
                      <li key={f.href}><a href={f.href} download>{f.label}</a></li>
                    ))}
                  </ul>
                </section>
              ))}
              <section>
                <h2 className="util-h">{MEMBERS.alsoHeading}</h2>
                <div>{MEMBERS.also.map(line => <p key={line}>{line}</p>)}</div>
              </section>
            </div>
          )}
        </div>
      </main>
      <Footer onCover={false} />
    </>
  )
}
