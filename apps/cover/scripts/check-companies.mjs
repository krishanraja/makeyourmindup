// The company pages, checked in a browser on the built site (npm run check-companies).
//
// check-reader builds on one frozen edition, where no company is in three stories, so it never sees these pages. This
// builds on twenty invented editions with the longest names the pages can meet, refuses every address outside this
// computer, and answers the sign-up itself: it spends nothing and reaches nobody. It checks, at every width, text size
// and theme, that nothing overflows, no two names on the map touch, no line runs behind another company's name, and
// every word is at least 14 pixels and 4.5 to 1; then it walks from one company to the next and back, and signs up.
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, utimesSync } from 'node:fs'
import { createServer } from 'node:http'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const snapshot = JSON.parse(readFileSync(join(root, 'content/edition-snapshot.json'), 'utf8'))
const days = Array.from({ length: 20 }, (_, i) => new Date(Date.now() - (i + 1) * 86_400_000).toISOString().slice(0, 10))
const LONG = 'Interscope Geffen Entertainment Holdings'
const CAST = [LONG, 'Universal Music Publishing Group', 'Communications Workers of America', 'Warner Bros. Discovery', 'Take-Two Interactive', 'Suno', 'Deezer', 'The Washington Post', 'OpenAI']
const url = 'https://www.example.com/story'
/** Every edition: one story with the whole cast, and one with a pair, so that lines differ in weight. */
function edition(day) {
  const n = days.indexOf(day), rooms = snapshot.subsectors
  const story = (id, companies, i) => ({ ...snapshot.items[0], id, subsector: rooms[i].key, date: day, source: 'Example Broadcasting Corporation', url: url + id, image: null, companies,
    headline: 'An independent broadcaster renegotiates redistribution of its soundtrack catalogue with everyone', dek: companies.join(', ') + ' renegotiate international redistribution of a soundtrack that three composers say they never agreed to share.',
    question: 'If nobody in the room can say who made the recording, who should be paid when it is played again next year?' })
  const items = [story('all-' + n, n < 3 ? CAST : ['Suno', LONG], 0), story('pair-' + n, n < 3 ? ['Paradox', 'Tidal', 'Unity'] : ['Solo'], 1)]
  return { ...snapshot, edition_date: day, generated_at: new Date(Date.parse(day) + 6 * 3_600_000).toISOString(), items, pieces: [], week_cards: [],
    subsectors: rooms.map(r => ({ ...r, story_count: items.filter(i => i.subsector === r.key).length })),
    trends: [
      { key: 'technology', label: 'Technology', line: '', items: [{ id: 't' + n, date: day, source: 'Example Broadcasting Corporation', url: url + 't' + n, headline: 'OpenAI and the Communications Workers of America sign an agreement', dek: 'd', why: 'w' }] },
    ] }
}
const listen = server => new Promise(done => server.listen(0, '127.0.0.1', () => done(server.address().port)))
const asked = {}
let down = false
const hub = createServer((req, res) => {
  const query = new URL(req.url, 'http://hub').searchParams
  const day = query.get('date') ?? days[0]
  if (query.has('date')) asked[day] = (asked[day] ?? 0) + 1
  if (down) return res.writeHead(503).end()
  if (!days.includes(day)) return res.writeHead(404).end()
  res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify(query.has('archive') ? { ok: true, dates: days } : edition(day)))
})
const offline = "const real=globalThis.fetch;globalThis.fetch=(input,init)=>{const url=new URL(input.url??input);" +
  "return ['localhost','127.0.0.1'].includes(url.hostname)?real(input,init):Promise.reject(new TypeError('check-companies: no outside network'))}"
const executable = process.env.CHROME_PATH || chromium.executablePath()
if (!existsSync(executable)) throw new Error('No browser at ' + executable + '. Set CHROME_PATH, or run: npx playwright-core install chromium')

/** What is wrong with the page as drawn, in words. */
const faults = () => {
  const out = new Set(), wide = document.documentElement.clientWidth
  if (document.documentElement.scrollWidth > wide) out.add('the page scrolls sideways')
  const rgb = c => (c.match(/[\d.]+/g) || []).map(Number)
  const light = ([r, g, b]) => { const f = v => (v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b) }
  const behind = el => { for (; el; el = el.parentElement) { const c = rgb(getComputedStyle(el).backgroundColor); if (c.length === 3 || c[3] === 1) return c } return [255, 255, 255] }
  const walk = document.createTreeWalker(document.querySelector('main'), NodeFilter.SHOW_TEXT)
  while (walk.nextNode()) {
    const el = walk.currentNode.parentElement, text = walk.currentNode.textContent.trim()
    if (!text || el.closest('.sr,script,svg,[aria-hidden]')) continue
    const range = document.createRange(); range.selectNodeContents(walk.currentNode)
    for (const r of range.getClientRects()) if (r.width && (r.right > wide + 1 || r.left < -1)) out.add('runs off the screen: ' + text.slice(0, 40))
    if (!el.closest('[class^="co-"],[class*=" co-"]')) continue
    const s = getComputedStyle(el), [a, b] = [light(rgb(s.color)), light(behind(el))].sort((x, y) => y - x)
    if (parseFloat(s.fontSize) < 14) out.add('under 14 pixels: ' + text.slice(0, 40))
    if ((a + 0.05) / (b + 0.05) < 4.5) out.add('under 4.5 to 1: ' + text.slice(0, 40))
  }
  for (const el of document.querySelectorAll('.co-map a, .co-join button, .co-join input[type=email], .co-name, .co-all a')) if (el.getBoundingClientRect().height < 43.5) out.add('too short to press: ' + (el.textContent || el.name))
  const map = document.querySelector('.co-map')
  if (map) {
    const box = map.getBoundingClientRect(), names = [...map.querySelectorAll('.co-node')].map(el => ({ el, r: el.getBoundingClientRect(), name: el.querySelector('b').textContent }))
    for (const [i, a] of names.entries()) {
      if (a.r.left < -1 || a.r.right > wide + 1 || a.r.top < box.top - 24 || a.r.bottom > box.bottom + 24) out.add('off the map: ' + a.name)
      if ([...a.el.children].some(c => { const r = c.getBoundingClientRect(); return r.left < a.r.left - 1 || r.right > a.r.right + 1 || r.top < a.r.top - 1 || r.bottom > a.r.bottom + 1 })) out.add('name wider than its block: ' + a.name)
      for (const b of names.slice(i + 1)) if (a.r.left < b.r.right - 1 && b.r.left < a.r.right - 1 && a.r.top < b.r.bottom - 1 && b.r.top < a.r.bottom - 1) out.add('names touch: ' + a.name + ' and ' + b.name)
    }
    // On a wide screen a line may run behind the two names it joins and no other. A phone draws no such lines.
    const lines = map.querySelector('.co-lines')
    if (getComputedStyle(lines).display !== 'none') for (const line of lines.querySelectorAll('line')) {
      const at = k => line[k].baseVal.value / 100, hit = new Set()
      for (let t = 0; t <= 1; t += 0.01) {
        const x = box.left + box.width * (at('x1') + (at('x2') - at('x1')) * t), y = box.top + box.height * (at('y1') + (at('y2') - at('y1')) * t)
        for (const n of names) if (!n.el.classList.contains('co-me') && x > n.r.left && x < n.r.right && y > n.r.top && y < n.r.bottom) hit.add(n.name)
      }
      if (hit.size > 1) out.add('one line behind two names: ' + [...hit].join(' and '))
    }
  }
  return [...out]
}

let site, browser
try {
  const env = { ...process.env, HUB_URL: 'http://127.0.0.1:' + (await listen(hub)) + '/today', NODE_OPTIONS: '--import=data:text/javascript,' + encodeURIComponent(offline), NEXT_TELEMETRY_DISABLED: '1' }
  const build = await new Promise(done => spawn('npx', ['next', 'build'], { cwd: root, stdio: 'inherit', env }).on('exit', done))
  if (build) throw new Error('The site did not build')
  const spare = createServer(), port = await listen(spare)
  await new Promise(done => spare.close(done))
  const origin = 'http://localhost:' + port
  const start = () => spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-p', String(port)], { cwd: root, stdio: 'ignore', env })
  const up = async () => {
    for (let tries = 0; !await fetch(origin + '/robots.txt').then(r => r.ok).catch(() => false); tries++) {
      if (tries > 60) throw new Error('The site did not start')
      await new Promise(done => setTimeout(done, 500))
    }
  }
  site = start()
  await up()
  browser = await chromium.launch({ executablePath: executable })
  const long = '/companies/interscope-geffen-entertainment-holdings'
  let looked = 0
  for (const theme of ['light', 'dark']) for (const width of [320, 360, 390, 412, 768, 1280]) for (const scale of [1, 1.3]) {
    const context = await browser.newContext({ viewport: { width, height: 844 }, reducedMotion: 'reduce' })
    await context.addInitScript(t => localStorage.setItem('mymu-theme', t), theme)
    for (const path of ['/companies', long, '/companies/paradox', '/companies/solo', '/companies/openai']) {
      const page = await context.newPage()
      // A page that is missing or empty has nothing to overflow, so it must never count as a pass.
      assert.equal((await page.goto(origin + path)).status(), 200, path + ' is there')
      assert.ok(await page.locator(path === '/companies' ? '.co-list > li' : '.co-stories article').count() >= 3, path + ' has its stories')
      await page.evaluate(async s => { document.documentElement.style.fontSize = s * 100 + '%'; await document.fonts.ready }, scale)
      assert.deepEqual(await page.evaluate(faults), [], path + ' at ' + width + ' pixels, ' + scale + ' text, ' + theme)
      looked++
      await page.close()
    }
    await context.close()
  }

  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  const page = await context.newPage()
  await page.goto(origin + '/companies')
  await page.locator('.co-name', { hasText: LONG }).tap()
  await page.waitForURL('**' + long)
  assert.equal(await page.locator('.co-map a').count(), 8, 'the map holds eight names')
  await page.locator('.co-map a', { hasText: 'Suno' }).tap()
  await page.waitForURL('**/companies/suno')
  assert.equal(await page.locator('.co-me b').textContent(), 'Suno', 'the pressed name is now in the middle')
  assert.equal(await page.locator('.co-map a', { hasText: LONG }).count(), 1, 'and the way back is on its map')
  assert.equal((await page.goto(origin + '/companies/nobody-at-all')).status(), 404)

  // The sign-up, answered here. The address is in the request body and nowhere else.
  const posts = []
  let answer = { status: 200, body: { ok: true, sending: false } }
  await context.route('**/api/subscribe', route => { posts.push(route.request().postDataJSON()); return route.fulfill({ status: answer.status, json: answer.body }) })
  const join = async path => {
    await page.goto(origin + path)
    await page.locator('.co-join input[type=email]').fill('reader@example.org')
    await page.locator('.co-join button').tap()
  }
  await join(long)
  await page.getByText('Check your inbox.').waitFor()
  assert.match(posts.at(-1).url, /[?&]from=mym&src=company$/, 'counted as a sign-up from a company page')
  assert.ok(await page.evaluate(() => document.activeElement?.closest('.co-join[role=status]') !== null), 'the reader keeps their place: focus is on the result')
  await join(long + '?from=ig&src=bio-home')
  await page.locator('.co-join[role=status]').waitFor()
  assert.match(posts.at(-1).url, /[?&]from=ig&src=bio-home$/, 'a tagged arrival keeps its own tags')
  await join(long + '?utm_source=instagram&utm_campaign=bio')
  await page.locator('.co-join[role=status]').waitFor()
  assert.match(posts.at(-1).url, /from=mym&src=company/, 'a campaign with no door is counted here')
  assert.match(posts.at(-1).url, /utm_source=instagram/, 'and keeps its campaign')
  assert.ok(!page.url().includes('example.org'), 'the address is never in a link')
  // Two presses in the moment between the answer and the page redrawing are one sign-up.
  await page.goto(origin + long)
  const before = posts.length
  await page.evaluate(async () => {
    const form = document.querySelector('.co-join form'), real = window.fetch
    window.fetch = (...a) => { const p = real(...a); void p.then(r => r.clone().json()).then(() => { for (let i = 0; i < 5; i++) queueMicrotask(() => form.requestSubmit()) }); return p }
    form.querySelector('input[type=email]').value = 'reader@example.org'
    form.requestSubmit(); form.requestSubmit()
  })
  await page.locator('.co-join[role=status]').waitFor()
  assert.equal(posts.length - before, 1, 'one sign-up is sent once')
  answer = { status: 502, body: { ok: false, reason: 'unknown' } }
  await join(long)
  await page.locator('.co-issue').waitFor()
  assert.ok(await page.evaluate(() => document.activeElement?.classList.contains('co-issue')), 'focus is on the problem')
  assert.equal(await page.getByText('Check your inbox.').count(), 0, 'nobody is told to look for an email unless Substack accepted the request')

  const plain = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } })
  const still = await plain.newPage()
  await still.goto(origin + long)
  assert.equal(await still.locator('.co-map a').count(), 8, 'the whole map is there without scripts')
  assert.equal(await still.locator('.co-join form').getAttribute('action'), '/subscribe')
  assert.match(await still.locator('.co-join input[name=url]').getAttribute('value'), /src=company$/)
  // Two hours later. Everything kept is aged on disk and the site started again, so every page refreshes. A past edition
  // is kept for a week and may not be asked for: kept inside another store, all of them were, at every refresh.
  const pages = ['/companies', '/companies/suno', '/music', '/sitemap.xml', '/llms.txt']
  const refresh = async () => {
    site.kill()
    await new Promise(done => site.once('exit', done))
    const old = new Date(Date.now() - 2 * 3_600_000)
    for (const dir of ['.next/cache/fetch-cache', '.next/server/app']) for (const f of readdirSync(root + '/' + dir, { recursive: true, withFileTypes: true })) if (f.isFile()) utimesSync(f.parentPath + '/' + f.name, old, old)
    for (const day of days) asked[day] = 0
    site = start()
    await up()
    // The first visit is given the old page and starts the refresh. The second is given what the refresh made.
    const get = async () => Object.fromEntries(await Promise.all(pages.map(async path => { const r = await fetch(origin + path); return [path, r.ok ? await r.text() : ''] })))
    await get(); await new Promise(done => setTimeout(done, 2500))
    return get()
  }
  const holds = (texts, when) => { for (const path of pages) assert.ok(texts[path].includes('/companies/suno'), path + ' lost its companies ' + when) }
  holds(await refresh(), 'two hours later')
  assert.ok(asked[days[0]] > 0, 'the newest edition was asked for again, so the pages did refresh')
  // An industry page reads the last fourteen editions for itself, once an hour.
  assert.deepEqual(days.slice(14).filter(d => asked[d]), [], 'no older edition was asked for again')
  down = true
  holds(await refresh(), 'when the feed stopped answering')
  console.log('PASS companies: ' + looked + ' screens, the walk and the sign-up')
} finally {
  await browser?.close()
  site?.kill()
  hub.close()
}
