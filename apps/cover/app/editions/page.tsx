import { SectionPage } from '@/components/edition/SectionPage'
import { Tally } from '@/components/Tally'
import { editionPath, fullDate, storyPath } from '@/lib/desks'
import { pageMeta, publication } from '@/lib/discovery'
import { archiveStories } from '@/lib/edition'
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
  return <SectionPage paper="lilac" title="Edition archive" crumb={{ name: 'Edition archive', path: '/editions' }}>
    <Tally />
    {!dates ? <p className="section-empty">The archive is unavailable right now. <a href="/">Read the latest edition</a>.</p>
      : !dates.length && <p className="section-empty">Each morning's edition is filed here as it publishes. None is filed yet. <a href="/">Read the latest edition</a>.</p>}
    {[...months].map(([month, days]) => <section key={month} className="archive-month">
      <h2>{new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(days[0]))}</h2>
      <ol className="archive-days">{days.map(day => {
        const e = recent.get(day)
        const [lead, ...others] = e ? archiveStories(e) : []
        return <li key={day}>
          <time dateTime={day}><a href={editionPath(day)}>{fullDate(day)}</a>{e ? ' · ' + e.items.length + (e.items.length === 1 ? ' story' : ' stories') : ''}</time>
          <a className="a-day" href={lead ? storyPath(day, lead.id) : editionPath(day)}>{lead?.headline || ((dates || []).indexOf(day) < 31 ? 'Check this edition again' : 'Read the edition')}</a>
          {others.length > 0 && <ul>{others.map(i => <li key={i.id}><a href={storyPath(day, i.id)}>{i.headline}</a></li>)}</ul>}
        </li>
      })}</ol>
    </section>)}
  </SectionPage>
}
