import { afterEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import raw from '../content/edition-snapshot.json'
import { parseSnapshot } from '../lib/hub'
import { archiveDates, datedEdition, latestEdition, recentEditions } from '../lib/published'
import { absolute, editionSchema, markdownPath, pageMeta } from '../lib/discovery'
import { newsXml, editionRss } from '../lib/edition-feed'
import { CONFIG, legalUpdated, SITE } from '../lib/content'
import { editionPath } from '../lib/desks'
import { htmlToMarkdown, markdownText, pageFor, readable, visibleText } from '../lib/markdown'
import sitemap from '../app/sitemap'
import { GET as markdownCopy } from '../app/md/[...path]/route'
import { GET as llmsTxt } from '../app/llms.txt/route'

const real = globalThis.fetch
afterEach(() => { globalThis.fetch = real })
function hub(reply: (query: URLSearchParams) => unknown) {
  globalThis.fetch = async input => new Response(JSON.stringify(reply(new URL(String(input)).searchParams)))
}

test('unknown, impossible, future and mismatched edition dates have no dated snapshot', async () => {
  hub(() => raw)
  for (const day of ['unknown', '2026-02-30', '2999-01-01', '2000-12-31']) assert.equal(await datedEdition(day), null)
  globalThis.fetch = async () => new Response(null, { status: 404 })
  assert.equal(await datedEdition('2000-12-31'), null)
  assert.equal(await latestEdition(), null)
})

test('desks load the most recent 14 published days, once each, across gaps', async () => {
  const days = Array.from({ length: 18 }, (_, i) => '2025-01-' + String(i + 1).padStart(2, '0'))
  const seen: string[] = []
  hub(q => {
    if (q.has('archive')) return { ok: true, dates: [...days, days[0], '2999-12-31'] }
    const day = q.get('date')!
    seen.push(day)
    return { ...raw, edition_date: day, items: raw.items.map(item => ({ ...item, date: day })) }
  })
  assert.deepEqual(await archiveDates(), [...days].reverse())
  const issues = await recentEditions()
  assert.deepEqual(issues.map(s => s.edition_date), [...days].reverse().slice(0, 14))
  assert.equal(new Set(seen).size, 14)
  hub(() => raw)
  assert.equal(await archiveDates(), null)
})

test('feeds and structured data cite the original source and stable edition anchor', () => {
  const s = parseSnapshot(raw)
  const story = { ...s.items[0], id: 'a & b', headline: 'Music & <rights>' }
  const dated = { ...s, edition_date: '2025-01-20', items: [story] }
  const item = editionSchema(dated).mainEntity.itemListElement[0].item
  assert.equal(item.isBasedOn, story.url)
  assert.ok(item.url.endsWith('#a%20%26%20b'))
  const recent = newsXml([dated], Date.parse('2025-01-21T12:00:00Z'))
  assert.match(recent, /Music &amp; &lt;rights&gt;/)
  assert.doesNotMatch(newsXml([dated], Date.parse('2025-01-23')), /<news:title>/)
  assert.match(editionRss([dated]), /<guid isPermaLink="true">/)
})

test('public IndexNow proof matches the configured key', () => {
  assert.match(CONFIG.indexNowKey, /^[a-f0-9]{32}$/)
  assert.equal(readFileSync('public/' + CONFIG.indexNowKey + '.txt', 'utf8').trim(), CONFIG.indexNowKey)
})

// Markdown copies (the ruling of 15 Dec 2026): every page's copy carries the page's own visible words, in order.

const flat = (s: string) => s.replace(/\s+/g, '')
const esc = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll("'", '&#x27;')
const pagePaths = async () => {
  hub(q => q.has('archive') ? { ok: true, dates: ['2025-01-02', '2025-01-01'] } : raw)
  return (await sitemap()).map(e => new URL(e.url).pathname)
}
/** A page in the shape the site writes it: a header outside <main>, scripts, hidden and decorative bits, and the
 * edition's own headlines inside. */
function pageHtml(title: string) {
  const s = parseSnapshot(raw)
  return '<!DOCTYPE html><html><head><title>' + esc(title) + '</title><script>self.__next_f=[]</script></head><body>' +
    '<header><a href="/">Back to today<!-- --> edition</a></header><main class="wrap"><h1>' + esc(title) + '</h1>' +
    '<svg aria-hidden="true"><text>icon</text></svg><span aria-hidden="true">↗</span><div hidden="">Later</div>' +
    s.items.map(n => '<article><p><span>' + esc(n.source) + '</span><span>This week</span></p><h2><a href="' + editionPath(s.edition_date) + '#' + n.id + '">' +
      esc(n.headline) + '</a></h2><p>' + esc(n.dek) + ' <b>' + esc(n.why) + '</b></p></article>').join('') +
    '<table><caption>Prices</caption><tr><th>Company</th><th>Price</th></tr><tr><td>Sony<span>SONY</span></td><td>$25</td></tr></table>' +
    '<ol><li>One</li><li>Two<ul><li>Inner</li></ul></li></ol><script>var x = "not text"</script></main><footer>Terms</footer></body></html>'
}

test('every page in the sitemap has a Markdown copy, linked from the page as its text/markdown alternate', async () => {
  const pages = await pagePaths()
  assert.ok(pages.includes('/') && pages.includes('/why') && pages.includes(editionPath('2025-01-02')))
  for (const page of pages) {
    assert.ok(markdownPath(page).endsWith('.md'), page)
    assert.equal(pageFor(markdownPath(page)), page)
    const meta = pageMeta(page, 'Title', 'Description')
    assert.deepEqual(meta.alternates?.types, { 'text/markdown': absolute(markdownPath(page)) })
  }
  assert.equal(markdownPath('/'), '/index.md')
  assert.equal(pageFor('/index.md'), '/')
  for (const none of ['/members.md', '/api/tally.md', '/edition/2025-02-30.md', '/md/why.md', '/why']) assert.equal(pageFor(none), null)
})

test('each Markdown copy answers 200 as text/markdown, carries the page headlines and exactly its visible words', async () => {
  const s = parseSnapshot(raw)
  for (const page of await pagePaths()) {
    const asked: string[] = []
    globalThis.fetch = async input => { asked.push(String(input)); return new Response(pageHtml('Page ' + page), { status: 200 }) }
    const segments = markdownPath(page).slice(1, -3).split('/')
    const res = await markdownCopy(new Request('https://cover.test/md/' + segments.join('/')), { params: Promise.resolve({ path: segments }) })
    assert.equal(res.status, 200, page)
    assert.equal(res.headers.get('content-type'), 'text/markdown; charset=utf-8')
    assert.equal(res.headers.get('link'), '<' + absolute(page) + '>; rel="canonical"')
    assert.deepEqual(asked, ['https://cover.test' + page], 'the copy is made from this deployment\'s own page')
    const md = await res.text()
    assert.ok(md.startsWith('# Page ' + page + '\n'), page)
    for (const n of s.items) assert.ok(md.includes('## [' + n.headline + '](' + absolute(editionPath(s.edition_date) + '#' + n.id) + ')'), n.headline)
    const html = pageHtml('Page ' + page)
    assert.equal(flat(markdownText(md)), flat(visibleText(readable(html))))
    for (const bot of ['icon', '↗', 'Later', 'not text', 'Back to today', 'Terms', '__next_f']) assert.ok(md.includes(bot) === false, bot)
  }
})

test('a copy of a page that does not exist is not found, and a failing page never becomes an empty copy', async () => {
  const call = (path: string[]) => markdownCopy(new Request('https://cover.test/md/' + path.join('/')), { params: Promise.resolve({ path }) })
  globalThis.fetch = async () => { throw new Error('no page should be read') }
  assert.equal((await call(['members'])).status, 404)
  assert.equal((await call(['md', 'why'])).status, 404)
  globalThis.fetch = async () => new Response('gone', { status: 404 })
  assert.equal((await call(['edition', '2025-01-03'])).status, 404)
  globalThis.fetch = async () => new Response('down', { status: 503 })
  await assert.rejects(call(['why']))
})

test('the Markdown copy marks headings, lists, links and tables, and adds no words', () => {
  const md = htmlToMarkdown(pageHtml('The Edition'), 'https://makeyourmindup.ai/')
  assert.match(md, /^# The Edition$/m)
  assert.match(md, /^Prices\n\n\| Company \| Price \|\n\| --- \| --- \|\n\| Sony SONY \| \$25 \|$/m)
  assert.match(md, /^1\. One\n\n2\. Two\n   - Inner$/m)
  assert.equal(flat(markdownText(md)), flat(visibleText(readable(pageHtml('The Edition')))))
})

test('a vertical bar in a story survives beside table separators and escaped cell text', () => {
  const html = '<main><p>Film | Music | Sport</p><table><tr><td>Film | Music</td><td>Sport</td></tr></table></main>'
  const md = htmlToMarkdown(html, 'https://makeyourmindup.ai/')
  assert.equal(markdownText(md), 'Film | Music | Sport Film | Music Sport')
  assert.equal(flat(markdownText(md)), flat(visibleText(readable(html))))
})

test('a bold lead-in set on its own line keeps a space before the text after it', () => {
  const html = '<main><ul><li><b>Our pieces</b>One story taken apart.</li></ul></main>'
  const md = htmlToMarkdown(html, 'https://makeyourmindup.ai/why')
  assert.match(md, /^- \*\*Our pieces\*\* One story taken apart\.$/m)
  assert.equal(markdownText(md), 'Our pieces One story taken apart.')
})

test('llms.txt lists each page\'s Markdown copy beside its HTML address', async () => {
  globalThis.fetch = async input => String(input).includes('substack') ? new Response('', { status: 503 }) : new Response(JSON.stringify(raw))
  const text = await (await llmsTxt()).text()
  for (const page of ['/', '/music', '/art-design', '/creative-24', '/editions', '/why']) {
    assert.ok(text.includes(absolute(page) + ' (Markdown: ' + absolute(markdownPath(page)) + ')') ||
      text.includes(absolute(page) + ') (Markdown: ' + absolute(markdownPath(page)) + ')'), page)
  }
})

test('the sitemap dates the terms and privacy pages from the line those pages show', async () => {
  assert.equal(legalUpdated('Last updated: 9 December 2026'), '2026-12-09')
  assert.throws(() => legalUpdated('Last updated: soon'))
  hub(() => raw)
  for (const page of (await sitemap()).filter(e => /\/(terms|privacy)$/.test(e.url))) assert.equal(page.lastModified, legalUpdated(page.url.endsWith('/privacy') ? SITE.legal.privacy.updated : undefined))
})

test('the privacy page names the one cookie the members page sets', () => {
  const unlock = readFileSync(new URL('../app/members/unlock/route.ts', import.meta.url), 'utf8')
  const privacy = SITE.legal.privacy.sections.flatMap(s => s.body).join(' ')
  assert.match(unlock, /cookies\.set\(COOKIE[\s\S]*maxAge: 60 \* 60 \* 24 \* 365/)
  assert.doesNotMatch(privacy, /sets no cookies/)
  assert.match(privacy, /sets one cookie, and only when a member enters the members code/)
})

test('a list item may open on a heading, and an address may hold brackets, and the words still match the page', () => {
  const html = '<main><ul><li><h3>YouTube</h3><p>Sued. <a href="https://commons.wikimedia.org/wiki/File:A_(cropped).jpg">Photo: A</a></p></li></ul></main>', md = htmlToMarkdown(html, 'https://makeyourmindup.ai/')
  assert.match(md, /- ### YouTube/); assert.match(md, /\(https:\/\/commons\.wikimedia\.org\/wiki\/File:A_%28cropped%29\.jpg\)/)
  assert.equal(flat(markdownText(md)), flat(visibleText(readable(html))))
})
