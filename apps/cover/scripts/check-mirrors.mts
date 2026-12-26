// The Markdown copies, checked against the built site (npm run build first; `npm run verify` runs both). It starts
// `next start` on a free port, with a stand-in for the crawler ingest, and checks for every page in the sitemap:
//   - the HTML links its Markdown copy as rel="alternate" type="text/markdown";
//   - the copy answers 200 as text/markdown, names the HTML page as canonical and is not itself in the sitemap;
//   - the copy carries every heading of the page and exactly the page's visible words, in the same order;
// and that llms.txt lists each copy beside its page, and that the crawler hook reports a crawler's visit (host, path
// and slug only) and nothing for a reader. Counts only are printed.
import { spawn } from 'node:child_process'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import * as discoveryModule from '../lib/discovery.ts'
import * as markdownModule from '../lib/markdown.ts'

// The cover is not an ES module package, so tsx hands its TypeScript over as a CommonJS default export.
const unwrap = <T,>(m: T) => ((m as { default?: T }).default ?? m)
const { absolute, markdownPath } = unwrap(discoveryModule)
const { markdownText, readable, visibleText } = unwrap(markdownModule)

const fail: string[] = []
const check = (ok: unknown, what: string) => { if (!ok) fail.push(what) }
const flat = (s: string) => s.replace(/\s+/g, '')

const visits: unknown[] = []
const ingest = createServer((req, res) => {
  let body = ''
  req.on('data', c => { body += c })
  req.on('end', () => {
    visits.push({ auth: req.headers.authorization === 'Bearer test-token', ...JSON.parse(body || '{}') })
    res.writeHead(204).end()
  })
}).listen(0)
const free = () => new Promise<number>(ok => { const s = createServer().listen(0, () => { const p = (s.address() as AddressInfo).port; s.close(() => ok(p)) }) })
const port = await free()
const base = 'http://localhost:' + port
const server = spawn('npx', ['next', 'start', '-p', String(port)], {
  env: { ...process.env, AEO_CRAWLER_TOKEN: 'test-token', AEO_CRAWLER_URL: 'http://127.0.0.1:' + (ingest.address() as AddressInfo).port + '/visits' },
  stdio: 'ignore', detached: true,
})
const stop = () => { try { process.kill(-server.pid!, 'SIGTERM') } catch { /* already gone */ } ingest.close() }

try {
  for (let i = 0; ; i++) {
    try { if ((await fetch(base + '/robots.txt')).ok) break } catch { /* not up yet */ }
    if (i > 120) throw new Error('next start did not come up')
    await new Promise(r => setTimeout(r, 500))
  }
  const sitemap = await (await fetch(base + '/sitemap.xml')).text()
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1])
  check(urls.length > 0, 'the sitemap lists pages')
  check(urls.every(u => !u.endsWith('.md')), 'no Markdown copy is in the sitemap')
  // Every page, and the two newest editions of the archive (the rest are the same page on other days).
  const pages = urls.map(u => new URL(u).pathname).filter((p, i, all) => !p.startsWith('/edition/') || all.filter(q => q.startsWith('/edition/')).indexOf(p) < 2)
  const llms = await (await fetch(base + '/llms.txt')).text()
  let words = 0
  for (const page of pages) {
    const html = await (await fetch(base + page)).text()
    const md = absolute(markdownPath(page))
    check(html.includes('<link rel="alternate" type="text/markdown" href="' + md + '"/>'), page + ': links its Markdown copy')
    const res = await fetch(base + markdownPath(page))
    check(res.status === 200, page + ': copy answers 200, got ' + res.status)
    check(res.headers.get('content-type') === 'text/markdown; charset=utf-8', page + ': copy is text/markdown')
    check(res.headers.get('link') === '<' + absolute(page) + '>; rel="canonical"', page + ': copy names its page as canonical')
    const text = await res.text()
    const main = readable(html)
    check(flat(markdownText(text)) === flat(visibleText(main)), page + ': copy carries exactly the visible words, in order')
    const headings = [...html.matchAll(/<h([1-3])\b[^>]*>([\s\S]*?)<\/h\1>/g)].map(m => visibleText(readable('<main>' + m[2] + '</main>'))).filter(Boolean)
    for (const h of new Set(headings)) if (flat(visibleText(main)).includes(flat(h))) check(flat(text).includes(flat(h)), page + ': copy carries the heading "' + h + '"')
    // A headline set line by line in spans must read in the copy exactly as it is written, spaces and all: comparing
    // with the spaces taken out let "make yourmind up" through on /why.
    const bills = [...html.matchAll(/<h([1-3])\b[^>]*>((?:(?!<\/h\1>)[\s\S])*class="bill[\s\S]*?)<\/h\1>/g)].map(m => visibleText(readable('<main>' + m[2] + '</main>')))
    const said = markdownText(text)
    for (const h of new Set(bills)) if (visibleText(main).includes(h)) check(said.includes(h), page + ': the copy spaces the headline as the page does: "' + h + '"')
    words += visibleText(main).split(' ').length
    if (!page.startsWith('/edition/') && !['/terms', '/privacy'].includes(page)) check(llms.includes(absolute(page) + ' (Markdown: ' + md + ')') || llms.includes(absolute(page) + ') (Markdown: ' + md + ')'), page + ': llms.txt lists the copy beside the page')
  }
  for (const path of ['/nothing.md', '/md/nothing', '/api/tally.md']) check((await fetch(base + path)).status === 404, path + ' is not found')

  // Check the actual response, before scripts can replace an empty error page.
  const missing = await fetch(base + '/edition/2026-02-30')
  const source = await missing.text()
  const body = source.match(/<body\b[^>]*>([\s\S]*?)<\/body>/)?.[1].replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, '') || ''
  check(missing.status === 404 && source.includes('content="noindex'), 'a missing date is a genuine non-indexable 404')
  check(source.includes('<title>Edition not found') && !source.includes('rel="canonical"'),
    'a missing edition does not claim the home page title or canonical')
  check((body.match(/<h1\b/g) || []).length === 1 && body.includes('href="/editions"') && body.includes('href="/"'),
    'missing edition has one heading and both recovery links without scripts')

  // The crawler hook: a crawler's visit is reported once, with host, path and slug; a reader's, an asset's and an API
  // call's are not, and the crawler gets the same page a reader gets.
  const ua = (s: string) => ({ headers: { 'user-agent': s } })
  const reader = await (await fetch(base + '/why', ua('Mozilla/5.0 (Macintosh) Safari/605.1.15'))).text()
  const crawler = await (await fetch(base + '/why', ua('Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; GPTBot/1.2; +https://openai.com/gptbot)'))).text()
  check(flat(visibleText(readable(reader))) === flat(visibleText(readable(crawler))), 'a crawler is served the page a reader is served')
  await fetch(base + '/why.md', ua('Claude-User (claude-code/1.0)'))
  await fetch(base + '/robots.txt', ua('Mozilla/5.0 (compatible; PerplexityBot/1.0)'))
  await fetch(base + '/api/tally', ua('GPTBot/1.2'))
  await fetch(base + '/icon.png', ua('GPTBot/1.2'))
  await new Promise(r => setTimeout(r, 1500))
  const want = [
    { auth: true, host: 'localhost', path: '/robots.txt', bot: 'perplexitybot' },
    { auth: true, host: 'localhost', path: '/why', bot: 'gptbot' },
    { auth: true, host: 'localhost', path: '/why.md', bot: 'claude-user' },
  ]
  const got = (visits as { path: string }[]).sort((a, b) => a.path.localeCompare(b.path))
  check(JSON.stringify(got) === JSON.stringify(want), 'the crawler hook reported ' + visits.length + ' visits, want ' + want.length + ' with host, path and slug only')
  console.log(pages.length + ' pages, ' + words + ' words mirrored, ' + visits.length + ' crawler visits reported')
} catch (e) {
  fail.push(String(e))
} finally {
  stop()
}
if (fail.length) {
  for (const f of fail) console.error('FAIL ' + f)
  process.exit(1)
}
console.log('Markdown copies and crawler hook: all checks pass')
