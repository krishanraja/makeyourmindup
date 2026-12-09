import { SITE } from '@/lib/content'
import { qSnapshot, type Q } from '@/lib/q'
import { Three } from '../edition/Edition'
import { SubscribeForm } from '../edition/Subscribe'
import { SavedButton } from '../edition/Save'
import { SavedSheet } from '../edition/Saved'
import { Wordmark } from '../Wordmark'
import './q.css'

/**
 * The week's question card (lib/q.ts): Brain Food's question, its three stories as the front page draws them, compact,
 * each with Save, and the sign-up. Built only from the site's own parts (the calm page, the Three card, Save, the
 * Brain Food form), so it looks like the rest of the site. A Save here is counted with src=q, and so is a sign-up.
 */
export function QPage({ q }: { q: Q }) {
  const snapshot = qSnapshot(q.snapshot, q.three)
  const kicker = q.question?.source === 'edition' ? SITE.q.editionKicker : SITE.q.kicker
  return (
    <>
      <SavedSheet />
      <div className="edition-page calm evening q-page">
        <header className="c-head">
          <div className="c-bar">
            <a className="c-home" href="/" aria-label="Make Your Mind Up, home">
              <Wordmark width={204} height={23} />
            </a>
            <span className="c-when">
              <span className="lg">{SITE.brainFood.short}</span>
              <span className="sm">{SITE.brainFood.short}</span>
            </span>
            <SavedButton className="c-saved" />
          </div>
        </header>
        <main className="c-wrap" id="q">
          <section className="q-open" aria-labelledby="qH">
            {q.question && <p className="q-k">{kicker}</p>}
            <h1 id="qH">{q.question?.text ?? SITE.q.heading}</h1>
            <p className="q-lede">{q.question ? SITE.q.lede : SITE.q.ledeNoQuestion}</p>
          </section>
          {q.three.map((s, i) => (
            <Three key={s.item.id} story={s} n={i + 1} snapshot={snapshot} dated={!q.isFixture} whyIn="" compact surface="q" />
          ))}
          <section className="c-done" aria-labelledby="qDone">
            <div>
              <h2 id="qDone">{SITE.q.signup}</h2>
              <p>
                Get <b>{SITE.brainFood.name}</b>, {SITE.brainFood.end}
              </p>
            </div>
            <SubscribeForm src="q" />
          </section>
        </main>
      </div>
    </>
  )
}
