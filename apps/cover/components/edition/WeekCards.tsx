import type { CSSProperties } from 'react'
import type { Desk, Snapshot, WeekCard } from '@/lib/hub'
import { Bill } from '../Bill'
import { BILL } from '@/lib/bill'
import { logoIn } from '@/lib/logos'
import { figureIn } from '@/lib/pictures'
import { Logo } from '../pictures/Logo'
import { roomImage } from '@/lib/room-images'
import { Picture } from './Story'
import './week.css'

/**
 * What this week means for you (Krish, 3 Dec 2026, on taking share prices off the site: "Nobody cares about share
 * prices, they care about what that means for them"). One entry per industry, as content-engine's daily edition writes
 * them (weekCards.ts): what changed this week, then, beginning "If you", what follows for the people it touches, and
 * the source it rests on. A reader choosing one industry sees its entry; on the whole edition every industry that has
 * one. An industry with none that week shows nothing.
 *
 * In the News Bill look (Ruling, Krish, 2026-12-25: this venture takes the look he approved from pictures) the entries
 * are ruled rows on the cream sheet, where they were rounded cards (3 Dec 2026): the industry and its source on the
 * left, what changed in the middle, what follows on the right. The small "This week" tag each card carried is gone,
 * as pictured: the heading says it, and the source line gives the day. Each entry opens on a picture since 27 December
 * 2026 (Krish: "its just text everywhere"): the figure it turns on, set as large as a photograph, or the logo of the company in it, or a photograph.
 */
const day = (iso: string) =>
  new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(iso + 'T12:00:00Z'))

export function WeekCards({ snapshot, desk = 'all', variant, current = true }: { current?: boolean; snapshot: Snapshot; desk?: Desk; variant: 'phone' | 'desk' | 'page' }) {
  const cards = snapshot.week_cards.filter((c) => desk === 'all' || c.subsector === desk)
  if (!cards.length) return null
  const label = (c: WeekCard) => snapshot.subsectors.find((r) => r.key === c.subsector)?.label || ''
  const id = 'wk-' + variant
  const heading = current ? 'What this week means for you' : 'What the week meant for you'
  return (
    <section className={'wk wk-' + variant + (variant === 'page' ? '' : ' paper-page')} aria-labelledby={id}>
      <h2 id={id} tabIndex={-1} className="wk-h">
        {variant === 'page' ? heading : <Bill text={heading} set={variant === 'desk' ? BILL.section : BILL.sectionPhone} />}
      </h2>
      <div className="wk-grid">
        {cards.map((c) => {
          // "If you release music made entirely with AI," reads as the lead; the consequence follows it.
          const cut = c.you.indexOf(','), figure = figureIn(c.change), logo = figure ? null : logoIn(c.change)
          return (
            <article className="wk-card" key={c.subsector}>
              {/* The figure the entry turns on, as the source gives it, the logo of the company in it, or its industry's photograph. The sentence holds
                  the figure too, so it is read out once. */}
              {figure ? <p className="wk-fig" aria-hidden="true"><span style={{ '--ch': figure.length } as CSSProperties}>{figure}</span></p>
                : <p className="wk-pic">{logo ? <Logo of={logo.key} name={logo.name} /> : <Picture src={roomImage(c.subsector)} />}</p>}
              <p className="wk-ind">{label(c)}</p>
              <p className="wk-src">
                <a href={c.url} rel="noopener">
                  Source: {c.source}, <span className="wk-day">{day(c.date)}</span>
                </a>
              </p>
              <p className="wk-chg">{c.change}</p>
              <p className="wk-you">
                {cut > 6 ? (
                  <>
                    <b>{c.you.slice(0, cut + 1)}</b>
                    {c.you.slice(cut + 1)}
                  </>
                ) : (
                  c.you
                )}
              </p>
            </article>
          )
        })}
      </div>
    </section>
  )
}
