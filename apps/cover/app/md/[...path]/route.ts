import { companyPage } from '@/lib/companies'
import { absolute } from '@/lib/discovery'
import { htmlToMarkdown, pageFor } from '@/lib/markdown'
import { numberPage } from '@/lib/numbers'
import { picturePage } from '@/lib/pictures'

// The Markdown copy of a page, at the page's own path with .md on the end (next.config.mjs rewrites /why.md here, and
// /index.md for the home page). It is made from the HTML this same deployment serves to people at that path, so it
// carries the same words in the same order (lib/markdown.ts). It refreshes on the page's own clock, 15 minutes and an
// hour for an edition: the page is read through the data cache on that clock and the copy is cached at the edge on it.
// The HTML page stays the canonical copy, and the Markdown copies are not in the sitemap.
export const dynamic = 'force-dynamic'

const missing = () => new Response('Not found\n', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } })

type Props = { params: Promise<{ path: string[] }> }
export async function GET(request: Request, { params }: Props) {
  const path = '/' + (await params).path.join('/')
  const page = companyPage(path) || numberPage(path) || picturePage(path) ? path : pageFor(path + '.md')
  if (page === null) return missing()
  const url = new URL(page, request.url)
  const revalidate = page.startsWith('/edition/') ? 3600 : 900
  const res = await fetch(url, { headers: { accept: 'text/html' }, next: { revalidate } })
  if (res.status === 404) return missing()
  // Any other failure is an error, never an empty or partial copy.
  if (res.ok === false) throw new Error('page ' + page + ' answered ' + res.status)
  return new Response(htmlToMarkdown(await res.text(), absolute(page)), {
    headers: {
      'content-type': 'text/markdown; charset=utf-8',
      link: '<' + absolute(page) + '>; rel="canonical"',
      'cache-control': 'public, s-maxage=' + revalidate + ', stale-while-revalidate=86400',
    },
  })
}
