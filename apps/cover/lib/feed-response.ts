import { archiveDates, readDates } from './published'
import { editionRss, inNewsWindow, newsXml } from './edition-feed'

/** Only cache a complete, verified window. A temporary failure should cause
 * a reader or crawler to retry, never replace its saved feed with an empty one. */
export async function feedResponse(kind: 'rss' | 'news') {
  const unavailable = () => new Response('The edition archive is temporarily unavailable.', {
    status: 503, headers: { 'cache-control': 'no-store', 'retry-after': '300' },
  })
  const dates = await archiveDates()
  if (!dates) return unavailable()
  const now = Date.now()
  const window = kind === 'rss' ? dates.slice(0, 31) : dates.filter(day => inNewsWindow(day, now))
  const issues = await readDates(window)
  if (issues.length !== window.length) return unavailable()
  return new Response(kind === 'rss' ? editionRss(issues) : newsXml(issues, now), {
    headers: {
      'content-type': kind === 'rss' ? 'application/rss+xml; charset=utf-8' : 'application/xml; charset=utf-8',
      'cache-control': 'public, s-maxage=900, stale-if-error=86400',
    },
  })
}
