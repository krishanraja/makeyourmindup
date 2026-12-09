import { SectionPage } from '@/components/edition/SectionPage'
import { Tally } from '@/components/Tally'
import { editionPath, fullDate, storyPath } from '@/lib/desks'
import { pageMeta, publication } from '@/lib/discovery'
import { archiveDates, readDates } from '@/lib/published'

export const revalidate = 900
export const metadata = pageMeta('/editions', 'Daily edition archive | ' + publication,
  'Browse every published edition of AI news from the creative industries, grouped by month.', '/editions/opengraph-image', 'Edition archive')

export default async function Page() {
  const dates = await archiveDates()
  // The latest month reads as a list of editions with the stories each one led on; older days keep a plain link.
  const recent = new Map((await readDates((dates || []).slice(0, 31))).map((e) => [e.edition_date, e]))
  const months = new Map<string, string[]>()
  for (const date of dates || []) {
    const month = date.slice(0, 7)
    if (!months.has(month)) months.set(month, [])
    months.get(month)!.push(date)
  }
  return <SectionPage title="Edition archive" crumb={{ name: 'Edition archive', path: '/editions' }}>
    <Tally />
    {!dates ? <p className="section-empty">The archive is unavailable right now. <a href="/">Read today's edition</a>.</p>
      : !dates.length && <p className="section-empty">Each morning's edition is filed here as it publishes. None is filed yet. <a href="/">Read the latest edition</a>.</p>}
    {[...months].map(([month, days]) => <section key={month} className="archive-month">
      <h2>{new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(days[0]))}</h2>
      <ol className="archive-days">{days.map(day => {
        const e = recent.get(day)
        return <li key={day}>
          <time dateTime={day}>{fullDate(day)}{e ? ' · ' + e.items.length + ' stories' : ''}</time>
          <a className="a-day" href={editionPath(day)}>{e?.items[0]?.headline || 'Read the edition'}</a>
          {e && e.items.length > 1 && <ul>{e.items.slice(1, 3).map(i => <li key={i.id}><a href={storyPath(day, i.id)}>{i.headline}</a></li>)}</ul>}
        </li>
      })}</ol>
    </section>)}
  </SectionPage>
}
