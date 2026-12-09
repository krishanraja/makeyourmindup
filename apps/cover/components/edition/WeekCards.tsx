import type { Desk, Snapshot, WeekCard } from '@/lib/hub'
import { weekEntry } from '@/lib/saves'
import { SaveMark } from './Save'
import './week.css'

/**
 * What this week means for you (Krish, 3 Dec 2026, on taking share prices off the site: "Nobody cares about share
 * prices, they care about what that means for them"; the design he answered "Go" that day). One card per industry, as
 * content-engine's daily edition writes them (weekCards.ts): what changed this week, then, beginning "If you", what
 * follows for the people it touches, and the source it rests on. A reader choosing one industry sees its card; on the
 * whole edition every industry that has one. An industry with no card that week shows nothing.
 */
const day = (iso: string) =>
  new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(iso + 'T12:00:00Z'))

export function WeekCards({ snapshot, desk = 'all', variant, saves = true }: { snapshot: Snapshot; desk?: Desk; variant: 'phone' | 'desk' | 'page'; saves?: boolean }) {
  const cards = snapshot.week_cards.filter((c) => desk === 'all' || c.subsector === desk)
  if (!cards.length) return null
  const label = (c: WeekCard) => snapshot.subsectors.find((r) => r.key === c.subsector)?.label || ''
  const id = 'wk-' + variant
  return (
    <section className={'wk wk-' + variant} aria-labelledby={id}>
      <h2 id={id} className="wk-h">What this week means for you</h2>
      <div className="wk-grid">
        {cards.map((c) => {
          // "If you release music made entirely with AI," reads as the lead; the consequence follows it.
          const cut = c.you.indexOf(',')
          return (
            <article className="wk-card" key={c.subsector}>
              <p className="wk-ind">
                <span>{label(c)}</span>
                <span>This week</span>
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
              <p className="wk-src">
                <a href={c.url} rel="noopener">
                  Source: {c.source}, {day(c.date)}
                </a>
              </p>
              {saves && <SaveMark entry={weekEntry(snapshot, c)} surface="week" />}
            </article>
          )
        })}
      </div>
    </section>
  )
}
