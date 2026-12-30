// The company pages, checked in a browser on the built site (npm run check-companies).
//
// check-reader builds on one frozen edition, where no company is in three stories, so it never sees these pages. This
// builds on twenty invented editions with the longest names the pages can meet, refuses every address outside this
// computer, and answers the sign-up itself: it spends nothing and reaches nobody. It checks, at every width, text size
// and theme, that nothing overflows, no two names on the map touch, no line runs behind another company's name, and
// every word is at least 14 pixels and 4.5 to 1; then it walks from one company to the next and back, and signs up.
//
// It also keeps a reader's own answers honest (components/own). This build is told Brain Food went out yesterday, so the
// boxes are on: a reader answers, meets the answer again under a later story, changes their mind, reads it all back and
// removes it, and nothing they typed may leave the browser. Eight days on, the boxes must have switched themselves off.
//
// And it reads the measured numbers (components/numbers) with invented figures as long as a figure can be: by slider, by
// arrow key, by mouse and by thumb, in the table and with no script, and again while their feed is down.
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, rmSync, utimesSync } from 'node:fs'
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
  // Two stories, eight days apart, that ask nearly the same thing in words no other story here uses.
  const words = { 9: ['Streaming service flags songs with little human input', 'How much human input does a song need to count as human-made?'], 1: ['Label verifies human input on every song', 'How will a label verify how much human input a song contains?'] }[n]
  // More stories on the newest day than the three that lead, so the phone's story card has somewhere to go next.
  if (!n) for (const i of [3, 4, 5]) items.push({ ...story('more-' + i, ['Solo'], i), headline: ['Orchard', 'Lighthouse', 'Quarry'][i - 3] + ' opens to visitors', question: 'Who looks after the ' + ['orchard', 'lighthouse', 'quarry'][i - 3] + '?' })
  if (words) items.push({ ...story('song-' + n, ['Suno', 'Deezer'], 2), headline: words[0], dek: 'Suno and Deezer disagree about it.', question: words[1] })
  return { ...snapshot, edition_date: day, generated_at: new Date(Date.parse(day) + 6 * 3_600_000).toISOString(), items, pieces: [], week_cards: [],
    subsectors: rooms.map(r => ({ ...r, story_count: items.filter(i => i.subsector === r.key).length })),
    trends: [
      { key: 'technology', label: 'Technology', line: '', items: [{ id: 't' + n, date: day, source: 'Example Broadcasting Corporation', url: url + 't' + n, headline: 'OpenAI and the Communications Workers of America sign an agreement', dek: 'd', why: 'w' }] },
    ] }
}
// The numbers as content-engine serves them: a long count, a share and an index over 78 weeks, up to three weeks ago.
const measures = JSON.parse(readFileSync(join(root, 'content/numbers.json'), 'utf8')).numbers
const monday = Date.now() - ((new Date().getUTCDay() + 6) % 7 + 21) * 86_400_000
const mondays = Array.from({ length: 78 }, (_, i) => new Date(monday - (77 - i) * 604_800_000).toISOString().slice(0, 10))
const numbers = { ok: true, version: 1, series: measures.flatMap(n => n.lines.map((l, k) => ({ key: l.key, producer: 'The Office for Independent Broadcasting Statistics', url: 'https://www.example.com/numbers', terms: 'Invented', unit: n.unit,
  points: mondays.map((day, i) => [day, n.unit === 'percent' ? 88.8 - i / 10 - k * 9 : n.unit === 'index' ? 108 - i / 2 - k * 30 : (n.slug === 'ai-building-kits' ? 1e6 : 1) * (188.8 - i - k * 40)]) }))) }
let askedNumbers = 0
const listen = server => new Promise(done => server.listen(0, '127.0.0.1', () => done(server.address().port)))
/** The answers the site has stored are kept under the real addresses, so an invented Brain Food left behind here would
 *  switch the boxes on in the next check to build in this folder. It did, on 27 December 2026. */
const forget = () => rmSync(join(root, '.next/cache/fetch-cache'), { recursive: true, force: true })
const asked = {}
let down = false
const hub = createServer((req, res) => {
  const query = new URL(req.url, 'http://hub').searchParams
  const day = query.get('date') ?? days[0]
  if (query.has('date')) asked[day] = (asked[day] ?? 0) + 1
  if (req.url.startsWith('/numbers')) askedNumbers++
  if (down) return res.writeHead(503).end()
  if (req.url.startsWith('/numbers')) return res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify(numbers))
  if (!days.includes(day)) return res.writeHead(404).end()
  res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify(query.has('archive') ? { ok: true, dates: days } : edition(day)))
})
const offline = "const real=globalThis.fetch;globalThis.fetch=(input,init)=>{const url=new URL(input.url??input);" +
  "if(url.hostname==='home.makeyourmindup.ai'&&url.pathname==='/api/v1/archive')return Promise.resolve(Response.json([{title:'Brain Food: An invented week',subtitle:'A line',post_date:'" + new Date(Date.now() - 86_400_000).toISOString() + "',canonical_url:'https://home.makeyourmindup.ai/p/an-invented-week'}]));" +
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
    // A chart's labels are kept from a screen reader, which has the table, but a reader sees them: they are looked at too.
    if (!text || el.closest('.sr,script,svg') || el.closest('[aria-hidden]') && !el.closest('.nu-plot,.nu-now') || getComputedStyle(el).visibility === 'hidden') continue
    const range = document.createRange(); range.selectNodeContents(walk.currentNode)
    for (const r of range.getClientRects()) if (r.width && (r.right > wide + 1 || r.left < -1)) out.add('runs off the screen: ' + text.slice(0, 40))
    if (!el.closest('[class^="co-"],[class*=" co-"],[class^="nu-"],[class*=" nu-"],.oa,.oa-page')) continue
    const s = getComputedStyle(el), [a, b] = [light(rgb(s.color)), light(behind(el))].sort((x, y) => y - x)
    if (parseFloat(s.fontSize) < 14) out.add('under 14 pixels: ' + text.slice(0, 40))
    if ((a + 0.05) / (b + 0.05) < 4.5) out.add('under 4.5 to 1: ' + text.slice(0, 40))
  }
  for (const el of document.querySelectorAll('.co-map a, .co-join .co-go, .co-name, .co-all a, .oa button, .oa-page button, .oa-do a, .oa textarea, .nu-slide input, .nu-all summary, .nu-name')) if (el.checkVisibility() && el.getBoundingClientRect().height < 43.5) out.add('too short to press: ' + (el.textContent || el.name))
  const chart = document.querySelector('.nu-chart')
  if (chart) {
    const at = el => el.getBoundingClientRect(), side = [...chart.querySelectorAll('.nu-side span:not(:first-child)')].map(at).sort((a, b) => a.top - b.top), field = at(chart.querySelector('.nu-field'))
    for (const [i, r] of side.entries()) if (i && r.top < side[i - 1].bottom) out.add('the labels beside the chart touch')
    if (side.some(r => r.right > field.left)) out.add('a label runs into the chart')
    const [a, b] = [...chart.querySelectorAll('.nu-months span')].map(at)
    if (a.right > b.left - 8 && a.bottom > b.top + 1) out.add('the dates under the chart touch')
    for (const dot of chart.querySelectorAll('.nu-dot')) { const r = at(dot); if (r.left < field.left - 9 || r.right > field.right + 9 || r.top < field.top - 9 || r.bottom > field.bottom + 9) out.add('a point is off the chart') }
  }
  for (const b of document.querySelectorAll('.nu-now b')) if (b.scrollWidth > b.clientWidth + 1) out.add('a figure is wider than its place: ' + b.textContent)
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
  const env = { ...process.env, HUB_URL: 'http://127.0.0.1:' + (await listen(hub)) + '/today', NODE_OPTIONS: '--import=data:text/javascript,' + encodeURIComponent(offline), NEXT_TELEMETRY_DISABLED: '1', TALLY_SECRET: 'an-invented-secret-for-this-check' }
  // For the minutes when only this file is changing: --built looks again at the build already here, and --walk leaves
  // out the screens.
  if (!process.argv.includes('--built')) forget()
  const build = !process.argv.includes('--built') && await new Promise(done => spawn('npx', ['next', 'build'], { cwd: root, stdio: 'inherit', env }).on('exit', done))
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
  /** Answers a reader could have kept, with the longest words the box allows. */
  const kept = [0, 1, 2, 3].map(i => ({ id: 'all-' + (i + 3), q: 'If nobody in the room can say who made the recording, who should be paid when it is played again next year?', h: 'An independent broadcaster renegotiates redistribution of its soundtrack catalogue with everyone',
    href: '/edition/' + days[i + 3] + '#all-' + (i + 3), day: days[i + 3], cast: CAST.map(name => ({ slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, ''), name })), at: 1000 + i, text: 'Whoever can show their drafts. ' + 'Donaudampfschifffahrtsgesellschaft '.repeat(5).trim(), ...(i && { after: 'all-' + (i + 2), mind: i % 2 ? 'changed' : 'same' }) }))
  kept.push({ id: 'song-9', q: 'How much human input does a song need to count as human-made?', h: 'Streaming service flags songs with little human input', href: '/edition/' + days[9] + '#song-9', day: days[9], cast: [{ slug: 'suno', name: 'Suno' }], at: 1, text: 'If a person wrote the words, it is their song.' })
  const screens = ['light', 'dark'].flatMap(theme => [320, 360, 390, 412, 768, 1280].flatMap(width => [1, 1.3].map(scale => ({ theme, width, scale })))).slice(process.argv.includes('--walk') ? 48 : 0)
  await Promise.all(Array.from({ length: 4 }, async () => {
    for (let screen; (screen = screens.shift());) {
      const { theme, width, scale } = screen
      const context = await browser.newContext({ viewport: { width, height: 844 }, reducedMotion: 'reduce' })
      await context.addInitScript(([t, k]) => { localStorage.setItem('mymu-theme', t); localStorage.setItem('mymu-answers', k) }, [theme, JSON.stringify(kept)])
      for (const path of ['/companies', long, '/companies/paradox', '/companies/suno', '/companies/solo', '/companies/openai', '/your-answers', '/numbers', '/numbers/ai-building-kits', '/numbers/media-jobs']) {
        const page = await context.newPage()
        // A page that is missing or empty has nothing to overflow, so it must never count as a pass.
        assert.equal((await page.goto(origin + path)).status(), 200, path + ' is there')
        const rows = page.locator(path === '/companies' ? '.co-list > li' : path === '/your-answers' ? '.oa-log > li' : path === '/numbers' ? '.nu-list > li' : path.startsWith('/numbers/') ? '.nu-side span' : '.co-stories article')
        await rows.nth(2).waitFor()
        if (path === '/companies/solo') { await page.getByRole('button', { name: 'Answer it' }).first().click(); await page.locator('.oa textarea').waitFor() }
        if (path === '/companies/suno') await page.getByRole('button', { name: 'Still true' }).first().waitFor()
        if (path.startsWith('/numbers/')) { await page.locator('.nu-slide[data-ready]').waitFor(); await page.locator('.nu-all summary').click() }
        await page.evaluate(async s => { document.documentElement.style.fontSize = s * 100 + '%'; await document.fonts.ready }, scale)
        assert.deepEqual(await page.evaluate(faults), [], path + ' at ' + width + ' pixels, ' + scale + ' text, ' + theme)
        looked++
        await page.close()
      }
      await context.close()
    }
  }))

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

  // The way to subscribe is a link to Substack's own page with this page's public tags; pressed, Substack's form opens in
  // its place (scripts/check-subscribe-journey.mjs). Nothing here asks for an address.
  const away = 'https://home.makeyourmindup.ai/subscribe'
  const boxed = JSON.parse(readFileSync(new URL('../content/site.json', import.meta.url), 'utf8')).brainFood.box.on
  for (const path of [long, '/numbers/media-jobs']) for (const [query, tags] of [['', ''], ['?utm_source=instagram&utm_campaign=bio&email=reader%40example.org', '?utm_source=instagram&utm_campaign=bio']]) {
    await page.goto(origin + path + query)
    await page.waitForFunction(href => document.querySelector('.co-join .co-go')?.href === href, away + tags)
    assert.equal(await page.locator('.co-join input, .co-join iframe').count(), 0)
    if (!boxed) continue
    await page.locator('.co-join .co-go').click()
    assert.equal(await page.locator('.co-join iframe').getAttribute('src'), away.replace('/subscribe', '/embed') + tags)
  }

  // The numbers, on a phone and then with a mouse. The figures on top follow whichever way the reader moves.
  await page.goto(origin + '/numbers')
  assert.equal(await page.locator('.nu-list > li').count(), measures.length, 'every number is listed')
  await page.locator('.nu-name', { hasText: 'media job adverts' }).tap()
  await page.waitForURL('**/numbers/media-jobs')
  const figures = async p => (await p.locator('.nu-now').innerText()).split('\n').map(s => s.trim()).filter(Boolean)
  const dated = day => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(day))
  const slider = page.getByRole('slider'), OF = 'for every 100 in February 2020'
  await slider.waitFor()
  assert.deepEqual(await figures(page), [dated(mondays[77]), '70', 'UK', '40', 'US', OF], 'it opens on the newest date')
  await slider.focus(); await page.keyboard.press('ArrowLeft')
  assert.deepEqual(await figures(page), [dated(mondays[76]), '70', 'UK', '40', 'US', OF], 'one press is one week')
  await page.keyboard.press('Home')
  assert.deepEqual(await figures(page), [dated(mondays[0]), '108', 'UK', '78', 'US', OF], 'Home is the first date')
  assert.equal(await slider.getAttribute('aria-valuetext'), dated(mondays[0]) + ': UK 108, US 78, ' + OF, 'and it is said aloud')
  await page.locator('.nu-field').tap({ position: { x: (await page.locator('.nu-field').boundingBox()).width / 2, y: 40 } })
  assert.ok([mondays[38], mondays[39]].map(dated).includes((await figures(page))[0]), 'a tap on the chart reads that date')
  // A thumb that lands on the chart to scroll the page changes nothing it reads.
  await page.locator('.nu-field').evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  const said = await figures(page), field = await page.locator('.nu-field').boundingBox(), top = await page.evaluate(() => scrollY)
  const thumb = await context.newCDPSession(page), press = (type, y) => thumb.send('Input.dispatchTouchEvent', { type, touchPoints: y === undefined ? [] : [{ x: field.x + 30, y }] })
  await press('touchStart', field.y + 150)
  for (let y = 145; y > 20; y -= 5) await press('touchMove', field.y + y)
  await press('touchEnd')
  await page.waitForFunction(from => scrollY > from + 40, top)
  assert.deepEqual(await figures(page), said, 'a scroll that starts on the chart leaves the date alone')
  await page.locator('.nu-all summary').tap()
  assert.equal(await page.locator('.nu-all tbody tr').count(), 78, 'the table holds every figure')
  assert.match(await page.locator('.nu-all tbody tr').first().innerText(), new RegExp(dated(mondays[77]) + '\\s+70\\s+40'), 'newest first')
  const desk = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage()
  await desk.goto(origin + '/numbers/ai-building-kits'); await desk.locator('.nu-slide[data-ready]').waitFor()
  await desk.locator('.nu-field').hover({ position: { x: 1, y: 20 } })
  assert.deepEqual(await figures(desk), ['Week of ' + dated(mondays[0]), '188.8 million', 'OpenAI', '148.8 million', 'Anthropic'], 'a mouse over the chart reads that week')
  await desk.mouse.move(5, 5)
  assert.equal((await figures(desk))[0], 'Week of ' + dated(mondays[77]), 'and leaving goes back to the newest')
  assert.equal((await desk.goto(origin + '/numbers/nothing-at-all')).status(), 404)

  // A reader's own answers, on a phone. The site's counter keeps quiet in a driven browser, so this one does not say it is
  // driven: a check that cannot see the counter cannot promise that nothing typed goes into it.
  const SECRET = 'If a person wrote the words it is their song', LATER = 'Whoever can show <b>their</b> drafts'
  const sent = []
  const opened = async options => {
    const context = await browser.newContext(options)
    await context.addInitScript(() => Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false }))
    await context.route('**/api/tally', route => route.fulfill({ status: 204 }))
    context.on('request', r => sent.push(r.url() + ' ' + (r.postData() ?? '')))
    return context
  }
  const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, permissions: ['clipboard-read', 'clipboard-write'] }
  const inBox = page => page.evaluate(() => document.activeElement?.closest('.oa') !== null)
  const reader = await opened(phone), mine = await reader.newPage()
  const song = n => mine.locator('.co-stories article', { hasText: n === 9 ? 'Streaming service flags songs' : 'Label verifies human input' })
  await mine.goto(origin + '/companies/deezer')
  await song(9).getByRole('button', { name: 'Answer it' }).tap()
  assert.ok(await mine.evaluate(() => document.activeElement?.tagName === 'TEXTAREA'), 'the field is ready to type in')
  await song(9).getByRole('button', { name: 'Keep it' }).tap()
  assert.equal(await mine.evaluate(() => localStorage.getItem('mymu-answers')), null, 'an empty answer is not kept')
  await mine.keyboard.type(SECRET); await mine.keyboard.press('Enter')
  await song(9).locator('blockquote', { hasText: SECRET }).waitFor()
  assert.ok(await inBox(mine), 'the reader keeps their place')
  await song(1).getByText('How much human input does a song need').waitFor()
  assert.equal(await song(1).locator('blockquote').textContent(), SECRET, 'their own line comes back under the later story')
  await song(1).getByRole('button', { name: 'Still true' }).tap()
  await song(1).getByRole('button', { name: 'Change it' }).waitFor()
  assert.deepEqual(await mine.evaluate(() => JSON.parse(localStorage.getItem('mymu-answers')).map(o => o.mind ?? '')), ['same', ''], 'still true is kept as that')
  await song(1).getByRole('button', { name: 'Change it' }).tap()
  await song(1).locator('textarea').fill(LATER); await song(1).getByRole('button', { name: 'Keep it' }).tap()
  await song(1).getByText('You changed your mind').waitFor()
  await song(1).getByRole('link', { name: 'Your answers' }).tap()
  await mine.waitForURL('**/your-answers')
  await mine.getByText('2 answers. You changed your mind once.').waitFor()
  assert.deepEqual(await mine.locator('.oa-log blockquote').allTextContents(), [LATER, SECRET], 'newest first, and typed marks are only words')
  const today = await mine.evaluate(() => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date()))
  assert.deepEqual(await mine.locator('.oa-log time').allTextContents(), [today, today], 'dated by the day they were written, not the day of the story')
  await mine.getByRole('button', { name: 'Copy all' }).tap()
  await mine.getByText('Copied', { exact: true }).waitFor()
  assert.ok((await mine.evaluate(() => navigator.clipboard.readText())).includes(SECRET), 'and they can be taken away')
  await mine.evaluate(() => { navigator.clipboard.writeText = () => Promise.reject(new Error('refused')) })
  await mine.getByRole('button', { name: 'Copy all' }).tap()
  await mine.getByText('This browser would not copy them.').waitFor()
  await mine.getByRole('button', { name: /^Remove:/ }).last().tap()
  assert.equal(await mine.locator('.oa-log blockquote').count(), 1)
  assert.ok(await mine.evaluate(() => { const r = document.activeElement.getBoundingClientRect(); return document.activeElement.textContent === 'Undo' && r.top >= 0 && r.bottom <= innerHeight }), 'Undo is where the answer was, on the screen and ready')
  await mine.keyboard.press('Enter')
  assert.equal(await mine.locator('.oa-log blockquote').count(), 2, 'a removed answer can come back')
  assert.ok(await mine.evaluate(() => document.activeElement?.closest('.oa-log > li')?.textContent.includes('How much human input')), 'and the reader is on it')
  await mine.reload(); await mine.locator('.oa-log > li').nth(1).waitFor()
  await mine.getByRole('button', { name: 'Remove all' }).tap()
  await mine.getByText('Nothing here yet.').waitFor()
  assert.equal(await mine.evaluate(() => localStorage.getItem('mymu-answers')), null, 'nothing is left behind')

  // The phone's story card shows one story after another. Words belong to the story they were typed under.
  await mine.goto(origin + '/?view=list')
  await mine.locator('.k-row[data-story]').first().tap()
  const card = mine.locator('.k-card.on')
  const first = await card.locator('.k-sit > p').textContent()
  await card.getByRole('button', { name: 'Answer it' }).tap()
  await mine.keyboard.type('Half a thou')
  await card.getByRole('button', { name: 'Next story' }).tap()
  await mine.waitForFunction(q => document.querySelector('.k-card.on .k-sit > p')?.textContent !== q, first)
  assert.equal(await card.locator('textarea').count(), 0, 'the next story has a box of its own, still shut')
  await card.locator('.k-card-foot button').first().tap()
  await mine.waitForFunction(() => !document.querySelector('.k-card.on'))
  await mine.locator('.k-row[data-story]').first().tap()
  assert.equal(await card.locator('textarea').inputValue(), 'Half a thou', 'and the words are where they were left')
  await card.locator('textarea').focus(); await mine.keyboard.press('Escape')
  assert.equal(await card.count(), 1, 'Escape shuts the field and not the card')
  assert.equal(await card.locator('textarea').count(), 0)

  // A browser that will not keep anything: the words stay in the field and the reader is told.
  await mine.goto(origin + '/companies/deezer')
  await song(9).getByRole('button', { name: 'Answer it' }).tap()
  await mine.evaluate(() => { Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError') } })
  await mine.keyboard.type(SECRET); await mine.keyboard.press('Enter')
  await song(9).getByText('This browser would not keep it.').waitFor()
  assert.equal(await song(9).locator('textarea').inputValue(), SECRET)

  // Two boxes open at once, in two tabs: keeping one never pulls the reader out of the other.
  const [one, two] = [await reader.newPage(), await reader.newPage()]
  for (const tab of [one, two]) { await tab.goto(origin + '/companies/deezer'); await tab.locator('.oa button').first().waitFor() }
  await one.locator('.co-stories article').nth(2).getByRole('button', { name: 'Answer it' }).tap()
  await one.locator('.co-join .co-go').focus()
  await two.locator('.co-stories article').nth(3).getByRole('button', { name: 'Answer it' }).tap()
  await two.keyboard.type('From the other tab'); await two.keyboard.press('Enter')
  await one.getByText('From the other tab').first().waitFor()
  assert.equal(await one.evaluate(() => document.activeElement?.className), 'co-go', 'the reader is left where they were')

  // The box comes after the page, so it must come into space already kept for it. Held back here, it may not move a single
  // story when it arrives: boxes that pushed the page down left a reader who had chosen a story short of it.
  const early = await opened(phone)
  let late = 0
  await early.route('**/_next/static/chunks/**', async route => {
    const got = await route.fetch(), body = await got.text()
    if (body.includes('Answer it')) { late++; await new Promise(done => setTimeout(done, 1500)) }
    await route.fulfill({ response: got, body })
  })
  await Promise.all([['/?view=list', '.k-tcard'], ['/companies/deezer', '.co-stories article']].map(async ([path, stories]) => {
    const page = await early.newPage()
    await page.goto(origin + path)
    await page.evaluate(() => document.fonts.ready)
    const tops = () => page.evaluate(which => [...document.querySelectorAll(which)].map(el => Math.round(el.getBoundingClientRect().top + scrollY)), stories)
    const before = await tops()
    assert.equal(await page.locator('.oa').count(), 0, path + ': the boxes are still on their way')
    assert.ok(before.length > 2, path + ' has stories to move')
    await page.locator(stories + ' .oa').first().waitFor()
    assert.deepEqual(await tops(), before, path + ': no story moves when the boxes arrive')
  }))
  assert.ok(late > 0, 'the box was held back')

  for (const width of [390, 1280]) {
    const at = await opened({ viewport: { width, height: 844 }, reducedMotion: 'reduce' })
    const front = await at.newPage()
    await front.goto(origin + (width <= 760 ? '/?view=list' : '/'))
    const open = front.locator('.oa button:visible').first()
    await open.waitFor()
    assert.ok(await open.evaluate(el => el.getBoundingClientRect().top + scrollY > innerHeight), 'the box is below the first screen at ' + width)
    await open.click(); await front.keyboard.type(SECRET); await front.keyboard.press('Enter')
    await front.locator('.oa blockquote:visible', { hasText: SECRET }).waitFor()
    assert.deepEqual(await front.evaluate(faults), [], 'the front page at ' + width)
    await front.clock.install({ time: Date.now() + 8 * 86_400_000 }); await front.reload(); await front.waitForLoadState('networkidle')
    assert.equal(await front.locator('.oa').count(), 0, 'eight days after the last Brain Food the boxes are off')
    await front.goto(origin + '/your-answers'); await front.locator('.oa-log blockquote', { hasText: SECRET }).waitFor()
    await at.close()
  }
  const counted = sent.filter(r => r.includes('/api/tally'))
  assert.ok(counted.some(r => r.includes('"save"')), 'an answer kept is counted')
  for (const r of counted) assert.deepEqual(Object.keys(JSON.parse(r.slice(r.indexOf('{')))).sort(), ['event', 'from', 'src', 'token'], 'and the count carries nothing else')
  assert.deepEqual(sent.filter(r => /person(%20|\+| )wrote|their.{0,12}drafts|Half a|other tab/i.test(decodeURIComponent(r.replace(/%(?![0-9a-f]{2})/gi, '')))), [], 'nothing a reader typed leaves the browser')

  const plain = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } })
  const still = await plain.newPage()
  await still.goto(origin + long)
  assert.equal(await still.locator('.co-map a').count(), 8, 'the whole map is there without scripts')
  assert.equal(await still.locator('.co-join .co-go').getAttribute('href'), away, 'subscribing works without scripts')
  await still.goto(origin + '/numbers/media-jobs')
  assert.deepEqual(await figures(still), [dated(mondays[77]), '70', 'UK', '40', 'US', OF], 'the figures and the line are there without scripts')
  assert.equal(await still.locator('.nu-field polyline').count(), 3)
  assert.equal(await still.locator('.nu-slide').isVisible(), false, 'and no slider that would not move')
  // The way to the numbers is in every page's foot, on a phone and on a desk: the front page draws a foot for each.
  for (const width of [390, 1280]) {
    await still.setViewportSize({ width, height: 844 })
    for (const path of ['/', '/edition/' + days[1], '/music', long, '/numbers', '/editions', '/creative-24', '/why', '/members', '/terms', '/privacy']) {
      await still.goto(origin + path)
      assert.equal(await still.locator('footer a[href="/numbers"], .k-foot a[href="/numbers"]').filter({ visible: true }).count(), 1, path + ' links the numbers in its foot at ' + width + ' pixels')
    }
  }
  // Two hours later. Everything kept is aged on disk and the site started again, so every page refreshes. A past edition
  // is kept for a week and may not be asked for: kept inside another store, all of them were, at every refresh.
  const pages = ['/companies', '/companies/suno', '/music', '/sitemap.xml', '/llms.txt', '/numbers', '/numbers/media-jobs', '/gaming', '/companies/openai']
  const shows = { '/numbers': ['/numbers/media-jobs'], '/numbers/media-jobs': ['there are now 70 in the UK'], '/gaming': ['/numbers/software-jobs'], '/companies/openai': ['/numbers/ai-building-kits'], '/sitemap.xml': ['/companies/suno', '/numbers/media-jobs'], '/llms.txt': ['/companies/suno', '/numbers/media-jobs'] }
  const refresh = async () => {
    site.kill()
    await new Promise(done => site.once('exit', done))
    const old = new Date(Date.now() - 2 * 3_600_000)
    for (const dir of ['.next/cache/fetch-cache', '.next/server/app']) for (const f of readdirSync(root + '/' + dir, { recursive: true, withFileTypes: true })) if (f.isFile()) utimesSync(f.parentPath + '/' + f.name, old, old)
    for (const day of days) asked[day] = 0
    askedNumbers = 0
    site = start()
    await up()
    // The first visit is given the old page and starts the refresh. The second is given what the refresh made.
    const get = async () => Object.fromEntries(await Promise.all(pages.map(async path => { const r = await fetch(origin + path); return [path, r.ok ? await r.text() : ''] })))
    await get()
    // Wait for the feed to be asked, however busy the machine is, and then for the pages to be drawn from the answer.
    for (let i = 0; i < 80 && !(asked[days[0]] && askedNumbers); i++) await new Promise(done => setTimeout(done, 250))
    await new Promise(done => setTimeout(done, 2500))
    return get()
  }
  const holds = (texts, when) => { for (const path of pages) for (const what of shows[path] ?? ['/companies/suno']) assert.ok(texts[path].includes(what), path + ' lost ' + what + ' ' + when) }
  holds(await refresh(), 'two hours later')
  assert.ok(asked[days[0]] > 0, 'the newest edition was asked for again, so the pages did refresh')
  assert.ok(askedNumbers > 0 && askedNumbers <= 4, 'the numbers were asked for again, once for all the pages and not once for each: ' + askedNumbers)
  // An industry page reads the last fourteen editions for itself, once an hour.
  assert.deepEqual(days.slice(14).filter(d => asked[d]), [], 'no older edition was asked for again')
  down = true
  holds(await refresh(), 'when the feed stopped answering')
  console.log('PASS companies: ' + looked + ' screens, the walk, the sign-up and the numbers')
} finally {
  await browser?.close()
  site?.kill()
  forget()
  hub.close()
}
