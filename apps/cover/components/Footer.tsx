import Link from 'next/link'
import { CONFIG, SITE, subscribeUrl } from '@/lib/content'
import { fill } from '@/lib/legal'

/**
 * The foot of the members, terms and privacy pages in the News Bill look (Ruling, Krish, 2026-12-25: this venture takes
 * the look he approved from pictures): one butter sheet with the line, the one square button, the publication's links
 * as underlined words under a rule, and the mark across the full width. It is the only mark on those pages.
 * `onCover` is false there, where the last link goes home rather than to the top.
 */
export function Footer({ onCover = true }: { onCover?: boolean }) {
  const t = SITE.footer
  return (
    <footer className="site-foot paper paper-butter">
      <div className="sf-top">
        <p>{t.line}</p>
        <a href={subscribeUrl()} target="_blank" rel="noopener" className="nb-btn">
          {t.subscribe}
        </a>
      </div>
      <div className="sf-lines">
        <nav aria-label="Publication">
          <a href={CONFIG.substackUrl} target="_blank" rel="noopener">
            Substack
          </a>
          <Link href="/numbers">{t.numbers}</Link>
          <Link href="/saved">{t.saved}</Link>
          <Link href="/terms">{t.terms}</Link>
          <Link href="/privacy">{t.privacy}</Link>
          {onCover ? <a href="#top">{t.top}</a> : <Link href="/">{t.home}</Link>}
        </nav>
        <p>
          © {new Date().getUTCFullYear()} {t.copyright}
        </p>
        <p>{fill(t.note)}</p>
      </div>
      <img className="sf-mark" src="/hub/wordmark-on-colour.svg" alt="makeyourmindup" width={799} height={89} loading="lazy" />
    </footer>
  )
}
