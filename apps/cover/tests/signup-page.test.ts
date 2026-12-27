import { test, beforeEach, afterEach } from 'node:test'
import assert from 'node:assert/strict'
import { TITLE_FACES } from '../lib/anton-caps'
import { GET, POST } from '../app/subscribe/route'
import { CONFIG } from '../lib/content'

const base = CONFIG.siteUrl + '/subscribe'
const url = CONFIG.siteUrl + '/?subscribe&from=ig&src=bio&utm_source=ig&utm_medium=bio&utm_campaign=go-subscribe'
const away = CONFIG.substackUrl + '/subscribe'
const tagged = away + '?utm_source=ig&utm_medium=bio&utm_campaign=go-subscribe'
const get = (suffix = '') => GET(new Request(base + suffix))
const initial = globalThis.fetch
let calls: unknown[]
beforeEach(() => {
  calls = []
  globalThis.fetch = (async target => { calls.push(target); return new Response(null, { status: 204 }) }) as typeof fetch
})
afterEach(() => { globalThis.fetch = initial })

test("the plain page sends a reader to Substack's own page without the news feed or browser scripts", async () => {
  const page = get('?from=ig&src=bio&utm_source=ig&utm_medium=bio&utm_campaign=go-subscribe&email=hidden%40example.invalid&fbclid=decorated')
  assert.equal(page.status, 200)
  const html = await page.text()
  assert.ok(html.includes(`<a class="go" href="${tagged.replaceAll('&', '&amp;')}"`))
  assert.doesNotMatch(html, /<form|<input|<button|decorated|example\.invalid|target="_blank"|every saturday/i)
  assert.match(page.headers.get('content-security-policy')!, /form-action 'none'/)
  assert.equal(page.headers.get('referrer-policy'), 'strict-origin')
  assert.deepEqual(calls, [])
})

test('nobody is told they have joined, whatever the address of the page says', async () => {
  for (const query of ['', '?check-inbox', '?check-inbox=', '?showWelcome=true']) {
    assert.doesNotMatch(await get(query).text(), /check your inbox|you.re in|accepted|subscribed|thank/i)
  }
})

test("a form posted by a page opened earlier goes on to Substack's page, and its address goes nowhere", async () => {
  const send = (body: BodyInit, headers: Record<string, string> = {}) => POST(new Request(base, { method: 'POST', headers, body }))
  const fields = new URLSearchParams({ email: 'reader@example.invalid', url: url + '&email=hidden%40example.invalid#private' })
  const length = { 'content-length': String(fields.toString().length) }
  const res = await send(fields, length)
  assert.equal(res.status, 303)
  assert.equal(res.headers.get('location'), tagged)
  assert.match(res.headers.get('cache-control')!, /no-store/)
  assert.equal(res.headers.get('set-cookie'), null)
  for (const [body, headers] of [['not a form', { 'content-type': 'text/plain', 'content-length': '10' }],
    [new URLSearchParams({ email: 'reader@example.invalid', url: 'https://elsewhere.invalid/?utm_source=ig' }), length],
    [fields, { 'content-length': '5000' }]] as [BodyInit, Record<string, string>][]) {
    assert.equal((await send(body, headers)).headers.get('location'), away)
  }
  assert.deepEqual(calls, [])
})

test('the page can send one anonymous visit, without a URL or email', async () => {
  const previous = process.env.TALLY_SECRET
  try {
    process.env.TALLY_SECRET = 'local-visit-configuration'
    const html = await get('?from=ig&src=bio&email=hidden%40example.invalid').text()
    assert.doesNotMatch(html, /local-visit-configuration|example\.invalid|localStorage|location\.href/)
    const data = JSON.parse(/data-visit="([^"]+)"/.exec(html)![1].replaceAll('&quot;', '"'))
    assert.deepEqual(Object.keys(data).sort(), ['event', 'from', 'src', 'token'])
    assert.deepEqual([data.event, data.from, data.src], ['visit', 'ig', 'bio'])
  } finally {
    if (previous === undefined) delete process.env.TALLY_SECRET
    else process.env.TALLY_SECRET = previous
  }
})

test('the title of the plain page is drawn in the letters the page carries itself', async () => {
  const html = await get().text()
  assert.ok(html.includes(TITLE_FACES.brainFood.src), 'the letters are in the page')
  const title = html.match(/<h1>([^<]+)<\/h1>/)![1].toUpperCase()
  for (const letter of title) assert.ok(TITLE_FACES.brainFood.letters.includes(letter), `"${letter}" in "${title}": add it in scripts/anton-caps.py`)
})
