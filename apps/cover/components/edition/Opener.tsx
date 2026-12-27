import type { Snapshot } from '@/lib/hub'
import { storyHeading, type Story } from '@/lib/edition'
import { Bill } from '../Bill'
import { BILL } from '@/lib/bill'
import { roomImage } from '@/lib/room-images'
import { Picture } from './Story'
import { FirstScreenForm } from './Subscribe'
import './opener.css'

/**
 * The desktop opening sheet of the News Bill look (Ruling, Krish, 2026-12-25: this venture takes the look he approved
 * from pictures). One still butter poster: the question every piece answers, set to the full measure; what the page
 * is and where to start; and today's stories as pictures that jump to each one
 * (Krish, 27 December 2026: "We are also no where near visual enough on this site, its just text everywhere"). It replaces the scroll-driven opener
 * of 2 Dec 2026 ("D turns into A"), whose three picture cards grew into a front page as the reader scrolled: the same
 * words, now with nothing that moves, so it reads the same with scripts off and on any screen. The industry picker that
 * sat in it is in the header beside Overview and Brain Food (Edition.tsx).
 *
 * The front page also carries the email box Krish approved on 26 December 2026, beside today's stories, so it is whole on
 * the first screen; the two ways into the page step back to links under it, so one action leads. A dated edition from the
 * archive has no box and keeps its button.
 */
/** The page's one question, and the two sentences under it. The phone edition (CardsEdition.tsx) opens on the same words. */
export const QUESTION = 'Who gets paid when AI makes the work?'
export const openingLine = (three: Story[]) =>
  'AI news for the creative industries, every morning.' + (three.length === 3 && three.every(s => s.item.question) ? ' Three stories, each with a question to take into your day.' : '')
export const PICKED = 'Each picked because it gives you an idea, another angle or a question to think about. We check the facts against the original source.'

/** The picture a story is known by: its own, the person or company in it, or its industry's. */
export const pictureOf = (s: Story) => s.art?.url || s.portrait?.url || roomImage(s.item.subsector)

export function Opener({ three, snapshot, current, signup }: { three: Story[]; snapshot: Snapshot; current: boolean; signup: boolean }) {
  const room = (k: string) => snapshot.subsectors.find((r) => r.key === k)?.label || ''
  return (
    <section className="c-open op paper paper-butter" aria-labelledby="op-h">
      <h1 id="op-h">
        <Bill text={QUESTION} set={BILL.opening} />
      </h1>
      <div className="op-under">
        <div>
          <div className="op-intro">
            <p>{openingLine(three)}</p>
            {signup && <FirstScreenForm />}
          </div>
          <div className="op-row">
            <a className={'op-go ' + (signup ? 'nb-link' : 'nb-btn')} href={three[0] ? '#' + three[0].item.id : '#today'}>
              Start reading
            </a>
            <a className="op-ghost nb-link" href="/why">
              Why us
            </a>
          </div>
        </div>
        <div className="op-today">
          {/* Each story by its picture, so the first screen shows what the page is about before a word is read. */}
          <ol className="op-rows">
            {three.map((s) => (
              <li key={s.item.id}>
                <a href={'#' + s.item.id}>
                  <span className={'op-pic' + (s.own?.cover ? ' is-cover' : '')}><Picture src={pictureOf(s)} fallback={roomImage(s.item.subsector)} priority /></span>
                  <span className="op-k">{s.own?.label ?? room(s.item.subsector)}</span>
                  <span className="op-t">{s.item.headline}</span>
                </a>
              </li>
            ))}
          </ol>
          <div className="op-head">
            <h2>{storyHeading(three.length, current)}</h2>
            <p>{PICKED}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
