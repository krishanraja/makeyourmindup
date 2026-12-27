import { bigMoves, type Snapshot } from '@/lib/hub'
import { changeList } from '@/lib/change-list'
import './week.css'

/**
 * Big tech moves (Ruling, Krish, 2026-12-17: big tech moves also appear on the public daily hub at makeyourmindup.ai as
 * headlines linking their official source). content-engine fills the lane from the AI observatory's radar: what the
 * biggest AI and tech companies changed, from their own pages. Each entry is the source's own headline, who published
 * it and the day, linked to that page; nothing on it is written by a model. Shown on the whole edition only, under the
 * week's rows, in their look: ruled rows on the cream sheet (the News Bill look, Ruling, Krish, 2026-12-25). An edition
 * with no lane shows nothing.
 */
const day = (iso: string) =>
  new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(iso + 'T12:00:00Z'))

export function BigMoves({ snapshot, variant }: { snapshot: Snapshot; variant: 'phone' | 'desk' }) {
  const lane = bigMoves(snapshot)
  if (!lane) return null
  const id = 'bm-' + variant
  return (
    <section className={'wk wk-' + variant + ' bm paper-page'} aria-labelledby={id}>
      <h2 id={id} className="wk-h">{lane.label}</h2>
      {lane.line && <p className="bm-line">{lane.line}</p>}
      <div className="wk-grid">
        {lane.items.map((m) => (
          <article className="wk-card" key={m.id}>
            <p className="wk-ind">
              <span>{m.source}</span>
              <span>{day(m.date)}</span>
            </p>
            <p className="wk-src">
              <a href={m.url} rel="noopener">
                From {m.source}&rsquo;s own page
              </a>
            </p>
            <p className="wk-chg">
              <a className="bm-a" href={m.url} rel="noopener">
                {m.headline}
              </a>
            </p>
            {m.dek && (
              <div className="wk-you">
                {changeList(m.dek).map((group, i) => (
                  <div className="bm-chg" key={i}>
                    {group.label && <span>{group.label}</span>}
                    <div>
                      {group.lines.map((line, j) => (
                        <p key={j}>{line}</p>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  )
}
