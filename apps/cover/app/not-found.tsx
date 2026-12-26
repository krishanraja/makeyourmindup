import Link from 'next/link'
import { SITE } from '@/lib/content'
import { missingPage } from '@/lib/discovery'
import { Bill } from '@/components/Bill'
import { BILL } from '@/lib/bill'

export const metadata = missingPage(SITE.notFound.title)

// A page that is not there: one coral sheet in the News Bill look (the ruling of 25 December 2026, quoted in
// app/globals.css), the number as large as its half of the sheet allows and beside it, on the same foot, the title in
// the headline face, the line and the one square button home. On a phone they stack.
export default function NotFound() {
  const t = SITE.notFound
  return (
    <main className="nf paper paper-coral">
      <p className="nf-n"><Bill text="404" set={BILL.missing} /></p>
      <div>
        <h1><Bill text={t.title} set={BILL.missingTitle} /></h1>
        <p className="nf-b">{t.body}</p>
        <Link href="/" className="nb-btn">
          {t.cta}
        </Link>
      </div>
    </main>
  )
}
