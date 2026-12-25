import Link from 'next/link'
import { SITE } from '@/lib/content'
import { missingPage } from '@/lib/discovery'

export const metadata = missingPage(SITE.notFound.title)

// A page that is not there: one coral sheet in the News Bill look (the ruling of 25 December 2026, quoted in
// app/globals.css), the number and the title in the headline face in ink, and the one square button home.
export default function NotFound() {
  const t = SITE.notFound
  return (
    <main className="paper paper-coral flex min-h-[100svh] items-center">
      <div className="w-full py-20">
        <p className="display text-[clamp(7rem,30vw,20rem)]">404</p>
        <h1 className="display mt-4 text-[clamp(2.6rem,6vw,5rem)]">{t.title}</h1>
        <p className="mt-6 max-w-[34ch] text-2xl leading-snug">{t.body}</p>
        <Link href="/" className="nb-btn mt-10">
          {t.cta}
        </Link>
      </div>
    </main>
  )
}
