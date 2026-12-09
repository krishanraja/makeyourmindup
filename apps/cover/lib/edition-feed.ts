import { absolute, publication } from './discovery'
import { desks, editionPath, fullDate, storyPath } from './desks'
import type { Item, Sector, Snapshot } from './hub'

const escape = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;').replaceAll("'", '&apos;')
const declaration = '<?xml version="1.0" encoding="UTF-8"?>\n'

export function newsXml(editions: Snapshot[], now = Date.now()) {
  // The hub supplies the original publication day. Its generated_at can change with a price refresh.
  const recent = editions.filter(s => Date.parse(s.edition_date) >= now - 48 * 3600_000 && Date.parse(s.edition_date) <= now)
  const entries = recent.flatMap(s => s.items.map(n => `<url>
<loc>${escape(absolute(storyPath(s.edition_date, n.id)))}</loc>
<news:news><news:publication><news:name>${publication}</news:name><news:language>en</news:language></news:publication>
<news:publication_date>${s.edition_date}</news:publication_date><news:title>${escape(n.headline)}</news:title></news:news>
</url>`))
  return declaration + '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">' +
    entries.slice(0, 1000).join('\n') + '</urlset>'
}

export function editionRss(editions: Snapshot[]) {
  const items = editions.map(s => {
    const link = absolute(editionPath(s.edition_date))
    const stories = s.items.map(n => `<p><a href="${escape(absolute(storyPath(s.edition_date, n.id)))}">${escape(n.headline)}</a><br/>${escape(n.dek)} <a href="${escape(n.url)}">${escape(n.source)}</a></p>`).join('')
    return `<item><title>The Edition, ${fullDate(s.edition_date)}</title><link>${link}</link>
<guid isPermaLink="true">${link}</guid><pubDate>${new Date(s.edition_date).toUTCString()}</pubDate>
<description>${escape(stories)}</description></item>`
  })
  return declaration + `<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>The Edition | ${publication}</title><link>${absolute('/editions')}</link><language>en-GB</language>
<description>Daily AI news across the creative industries.</description>
<atom:link href="${absolute('/edition/feed.xml')}" rel="self" type="application/rss+xml"/>
${items.join('\n')}</channel></rss>`
}

/**
 * One desk's own feed (Build 6, Follow this desk): every story on that desk from the editions given, newest first, one
 * item per story, linked to its place in its dated edition and to its source. At most 60 items.
 */
export function deskRss(key: Sector, stories: readonly { date: string; item: Item }[]) {
  const d = desks[key]
  const self = absolute('/' + d.slug + '/feed.xml')
  const items = stories.slice(0, 60).map(({ date, item: n }) => {
    const link = absolute(storyPath(date, n.id))
    return `<item><title>${escape(n.headline)}</title><link>${escape(link)}</link>
<guid isPermaLink="true">${escape(link)}</guid><pubDate>${new Date(date).toUTCString()}</pubDate>
<description>${escape(`<p>${escape(n.dek)}</p><p><a href="${escape(n.url)}">${escape(n.source)}</a></p>`)}</description></item>`
  })
  return declaration + `<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>AI in ${escape(d.subject)} | ${publication}</title><link>${escape(absolute('/' + d.slug))}</link><language>en-GB</language>
<description>Daily reporting on how AI affects ${escape(d.beat)}, with source links.</description>
<atom:link href="${escape(self)}" rel="self" type="application/rss+xml"/>
${items.join('\n')}</channel></rss>`
}
