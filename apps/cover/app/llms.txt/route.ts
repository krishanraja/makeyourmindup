import { CONFIG, SITE } from '@/lib/content'
import { ANSWERS, answerPath } from '@/lib/answers'
import { deskKeys, desks, editionPath, fullDate } from '@/lib/desks'
import { absolute, markdownPath } from '@/lib/discovery'
import { COPY, companyPath, fill } from '@/lib/companies'
import { companyPages } from '@/lib/company-pages'
import { numberPages } from '@/lib/number-pages'
import { COPY as NUMBERS, counted, numberPath, says, yearAgo } from '@/lib/numbers'
import { COPY as PICTURES, HEADLINES_PATH, TOOLS_PATH, namedIn } from '@/lib/pictures'
import { headlinePicture, toolPicture } from '@/lib/picture-pages'
import { latestEdition } from '@/lib/published'
import { editionText } from '@/lib/edition-text'
import { latestPosts } from '@/lib/rss'

// A plain-text map of the publication for answer engines and agents, in the
// llms.txt convention. The latest pieces come from the same Substack feed as
// the cover (Substack's archive, with each piece's videos from the content engine) and refresh on the same 15 minutes, so it never lists a piece the
// cover would not. It names no person as writer or author: cite the publication
// (the ruling of 28 October 2026 in project-documentation/01_MEDIA_KIT.md, Voice).
export const dynamic = 'force-static'
export const revalidate = 900

// Each page's Markdown copy, beside its HTML address: the same words, for agents that read Markdown.
const md = (path: string) => ' (Markdown: ' + absolute(markdownPath(path)) + ')'

export async function GET() {
  const [snapshot, latest, all, numbers, headlines, tools] = await Promise.all([latestEdition(), latestPosts(20).catch(() => []), companyPages(), numberPages(), headlinePicture(), toolPicture()])
  const posts = latest.length ? latest : snapshot?.pieces || []
  const platforms = Object.entries(CONFIG.platforms).filter(([, url]) => url)
  const lines = [
    '# makeyourmindup',
    '',
    `> ${SITE.meta.description}`,
    '',
    ...editionText(snapshot),
    '',
    '## Desks and data',
    ...deskKeys.map(k => '- [' + desks[k].label + '](' + absolute('/' + desks[k].slug) + ')' + md('/' + desks[k].slug)),
    '- Creative 24: ' + absolute('/creative-24') + md('/creative-24'),
    '- Edition archive: ' + absolute('/editions') + md('/editions'),
    '- Edition RSS: ' + absolute('/edition/feed.xml'),
    '- Full edition and index: ' + absolute('/llms-full.txt'),
    '',
    ...(all?.companies.length ? [
      '## Companies named in three or more stories',
      '- ' + COPY.index.title + ': ' + absolute('/companies') + md('/companies'),
      ...all.companies.map(c => '- ' + fill(COPY.company.title, { name: c.name }) + ': ' + absolute(companyPath(c.slug)) + md(companyPath(c.slug))),
      '',
    ] : []),
    ...(numbers?.length ? [
      '## ' + NUMBERS.index.title,
      '- ' + NUMBERS.index.metaTitle + ': ' + absolute('/numbers') + md('/numbers'),
      ...(headlines ? ['- ' + PICTURES.headlines.metaTitle + ': ' + namedIn(headlines, 'all', 5).map(n => n.name + ' ' + n.total).join(', ') + '. ' + absolute(HEADLINES_PATH) + md(HEADLINES_PATH)] : []),
      ...(tools ? ['- ' + PICTURES.tools.metaTitle + ': ' + absolute(TOOLS_PATH) + md(TOOLS_PATH)] : []),
      ...numbers.map(n => '- ' + [n.question, says(n), yearAgo(n), counted(n)].filter(Boolean).join(' ') + ' ' + absolute(numberPath(n.slug)) + md(numberPath(n.slug))),
      '',
    ] : []),
    '## Pages',
    '- Latest edition: ' + absolute('/') + md('/'),
    ...(snapshot ? ['- The Edition, ' + fullDate(snapshot.edition_date) + ': ' + absolute(editionPath(snapshot.edition_date)) + md(editionPath(snapshot.edition_date))] : []),
    '- Why makeyourmindup exists: ' + absolute('/why') + md('/why'),
    ...ANSWERS.map(a => '- ' + a.question + ' ' + absolute(answerPath(a.slug)) + md(answerPath(a.slug))),
    '',
    '## Read and cite',
    '',
    `- Archive: ${CONFIG.substackUrl}/archive`,
    `- RSS feed: ${CONFIG.feedUrl}`,
    `- Sitemap of every piece: ${CONFIG.substackUrl}/sitemap.xml`,
    '- Cite a piece by its own URL, with makeyourmindup as author and publication.',
    '',
    '## Latest pieces',
    '',
    ...(posts.length
      ? posts.map(p => `- [${p.title}](${p.link})${p.blurb ? `: ${p.blurb}` : ''}${p.video ? ` Video: ${p.video.url}` : ''}${p.short ? ` Short: ${p.short.url}` : ''}`)
      : [`- See the archive: ${CONFIG.substackUrl}/archive`]),
    '',
    '## Elsewhere',
    '',
    ...platforms.map(([name, url]) => `- ${name}: ${url}`),
    '',
  ]
  return new Response(lines.join('\n'), {
    headers: { 'content-type': 'text/plain; charset=utf-8' },
  })
}
