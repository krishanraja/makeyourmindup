import { test, beforeEach, afterEach } from 'node:test'
import assert from 'node:assert/strict'
import { TITLE_FACES } from '../lib/anton-caps'
import { GET, POST } from '../app/subscribe/route'
import { POST as jsonPost } from '../app/api/subscribe/route'
import { archiveUrl } from '../lib/sending'
import { CONFIG } from '../lib/content'

const base = CONFIG.siteUrl + '/subscribe'
const url = CONFIG.siteUrl + '/?subscribe&from=ig&src=bio&utm_source=ig&utm_medium=bio&utm_campaign=go-subscribe'
const email = 'reader@example.invalid'
const send = (fields: Record<string, string> = { email, url }, headers = { origin: CONFIG.siteUrl } as Record<string, string>) =>
  POST(new Request(base, { method: 'POST', headers, body: new URLSearchParams(fields) }))
const get = (suffix = '') => GET(new Request(base + suffix))
const initial = globalThis.fetch
const counterURL = process.env.MYM_COUNTER_URL
const counterKey = process.env.MYM_COUNTER_KEY
let messages: Record<string, string>[]
let counts: unknown[]
let archiveReads: number
let provider: () => Response

beforeEach(() => {
  messages = []
  archiveReads = 0
  counts = []
  process.env.MYM_COUNTER_URL = 'https://counter.invalid'
  process.env.MYM_COUNTER_KEY = 'test-only'
  provider = () => new Response(null, { status: 303, headers: { location: '/?showWelcome=true' } })
  globalThis.fetch = (async (target, init) => {
    if (target === archiveUrl()) {
      archiveReads++
      return Response.json([])
    }
    if (String(target).startsWith('https://counter.invalid/')) {
      counts.push(JSON.parse(String(init?.body)))
      return new Response(null, { status: 204 })
    }
    assert.equal(target, CONFIG.substackUrl + '/api/v1/free?nojs=true')
    assert.equal(init?.method, 'POST')
    assert.equal(init?.redirect, 'manual')
    messages.push(JSON.parse(String(init?.body)))
    return provider()
  }) as typeof fetch
})
afterEach(() => {
  globalThis.fetch = initial
  if (counterURL === undefined) delete process.env.MYM_COUNTER_URL
  else process.env.MYM_COUNTER_URL = counterURL
  if (counterKey === undefined) delete process.env.MYM_COUNTER_KEY
  else process.env.MYM_COUNTER_KEY = counterKey
})

test('the short link works without loading the news feed, browser scripts or a provider', async () => {
  const page = get('?from=ig&src=bio&email=hidden%40example.invalid&fbclid=decorated')
  assert.equal(page.status, 200)
  const html = await page.text()
  assert.match(html, /<form method="post" action="\/subscribe"/)
  assert.match(html, /<label for="email">Your email/)
  assert.match(html, /https:\/\/www\.makeyourmindup\.ai\/subscribe\?from=ig&amp;src=bio/)
  assert.doesNotMatch(html, /decorated|example\.invalid|showWelcome|target="_blank"|every saturday/i)
  assert.match(page.headers.get('content-security-policy')!, /form-action 'self'/)
  assert.equal(page.headers.get('referrer-policy'), 'strict-origin')
  assert.deepEqual([messages, counts], [[], []])
})

test('a native submission carries valid campaign fields, then refreshes safely as a GET', async () => {
  const res = await send({ email, url: url + '&email=hidden%40example.invalid&fbclid=discard_me#private' })
  assert.equal(res.status, 303)
  assert.equal(res.headers.get('location'), '/subscribe?check-inbox')
  assert.match(res.headers.get('cache-control')!, /no-store/)
  assert.equal(res.headers.get('set-cookie'), null)
  assert.doesNotMatch(JSON.stringify(Object.fromEntries(res.headers)), /example\.invalid/)
  assert.equal(messages.length, 1)
  assert.equal(messages[0].email, email)
  assert.equal(messages[0].first_url, url)
  assert.equal(messages[0].current_url, url)
  assert.equal(messages[0].first_referrer, '')
  for (let i = 0; i < 2; i++) {
    const html = await get('?check-inbox').text()
    assert.match(html, /Check your inbox/)
    assert.doesNotMatch(html, /accepted your request|<form|example\.invalid|subscribed|Saturday/i)
  }
  assert.equal(messages.length, 1)
  assert.deepEqual(counts, [{ p_event: 'signup', p_from: 'ig', p_src: 'bio' }])
})

test('an untagged reader of the plain form counts under that form', async () => {
  await send({ email, url: base })
  assert.deepEqual(counts, [{ p_event: 'signup', p_from: 'mym', p_src: 'site-form' }])
})

test('the native form preserves a refused draft without leaking it to links or counters', async () => {
  provider = () => new Response(null, { status: 400 })
  const response = await send()
  const body = await response.text()
  assert.match(body, /aria-invalid="true"/)
  assert.match(body, /value="reader@example.invalid"/)
  assert.match(body, /role="alert"/)
  assert.doesNotMatch(body, /(?:href|action)="[^"]*example\.invalid/)
  assert.match(response.headers.get('cache-control')!, /private, no-store/)
  assert.equal(response.headers.get('location'), null)
  assert.deepEqual(counts, [])
  provider = () => new Response(null, { status: 302, headers: { location: '/?showWelcome=true' } })
  const retry = await send({ email: 'corrected@example.invalid', url })
  assert.equal(retry.status, 303)
  assert.equal(messages.length, 2)
  assert.equal(counts.length, 1)
})

test('an unexpected answer or timeout offers recovery without a silent retry or a false thank you', async () => {
  for (const answer of [
    () => new Response(null, { status: 302, headers: { location: '/?showWelcome=false' } }),
    () => new Response(null, { status: 503 }),
    () => { throw new Error('offline') },
  ]) {
    const before = messages.length
    provider = answer
    const response = await send()
    const body = await response.text()
    assert.equal(messages.length, before + 1)
    assert.match(body, /couldn’t confirm/)
    assert.match(body, /value="reader@example.invalid"/)
    assert.match(body, /href="https:\/\/home\.makeyourmindup\.ai\/subscribe\?utm_source=ig&amp;utm_medium=bio/)
    assert.equal(response.headers.get('location'), null)
    assert.deepEqual(counts, [])
  }
})

test('a malformed draft stays as plain input text, never as markup or a forwarded address', async () => {
  const draft = 'bad"><b>draft</b>'
  const body = await (await send({ email: draft, url })).text()
  assert.doesNotMatch(body, /<b>draft/)
  assert.match(body, /bad&quot;&gt;&lt;b&gt;draft/)
  assert.match(body, /aria-invalid="true"/)
  assert.deepEqual([messages, counts], [[], []])
})

test('form posts need same-origin evidence, one address, one page and the native form type', async () => {
  const origin = CONFIG.siteUrl
  const responses = [
    await send(undefined, {}),
    await send(undefined, { origin: 'null' }),
    await send(undefined, { origin: 'https://unrelated.invalid' }),
    await send(undefined, { origin, 'sec-fetch-site': 'cross-site' }),
    await send(undefined, { origin, 'content-type': 'text/plain' }),
    await send(undefined, { origin, 'content-length': '5000' }),
    await send({ email }),
    await POST(new Request(base, { method: 'POST', headers: { origin },
      body: new URLSearchParams([['email', email], ['email', email], ['url', url]]) })),
    await jsonPost(new Request(CONFIG.siteUrl + '/api/subscribe', { method: 'POST', headers: { origin },
      body: new URLSearchParams({ email, url }) })),
  ]
  for (const res of responses) {
    assert.equal(res.status, 400)
    assert.doesNotMatch(await res.text(), /example\.invalid/)
  }
  assert.deepEqual([messages, counts], [[], []])
  assert.equal((await send(undefined, { 'sec-fetch-site': 'same-origin' })).status, 303)
  assert.equal(messages.length, 1)
})

test('a Next-normalised empty query value still shows the inbox instructions', async () => {
  assert.match(await get('?check-inbox=').text(), /<h1>Check your inbox<\/h1>/)
  assert.match(await get('?check-inbox=other').text(), /<form/)
})

test('the local host alias used by Next does not break an ordinary same-origin POST', async () => {
  const local = (origin: string) => POST(new Request('http://localhost:3163/subscribe', {
    method: 'POST',
    headers: { origin, host: '127.0.0.1:3163', 'sec-fetch-site': 'same-origin' },
    body: new URLSearchParams({ email, url }),
  }))
  assert.equal((await local('http://127.0.0.1:3163')).status, 303)
  assert.equal((await local('http://127.0.0.1:3164')).status, 400)
  assert.equal((await local('http://unrelated.invalid:3163')).status, 400)
  assert.equal(messages.length, 1)
})

test('an inbox instruction never waits on an Edition or newsletter archive', async () => {
  assert.equal((await send()).status, 303)
  assert.equal(archiveReads, 0)
})

test('only the initial form can send an anonymous visit, without a URL or email', async () => {
  const previous = process.env.TALLY_SECRET
  try {
    process.env.TALLY_SECRET = 'local-visit-configuration'
    const html = await get('?from=ig&src=bio&email=hidden%40example.invalid').text()
    assert.doesNotMatch(html, /local-visit-configuration|example\.invalid|localStorage|location\.href/)
    const raw = /data-visit="([^"]+)"/.exec(html)?.[1]
    assert.ok(raw)
    const data = JSON.parse(raw.replaceAll('&quot;', '"'))
    assert.deepEqual(Object.keys(data).sort(), ['event', 'from', 'src', 'token'])
    assert.deepEqual([data.event, data.from, data.src], ['visit', 'ig', 'bio'])
    assert.equal(typeof data.token, 'string')
    provider = () => new Response(null, { status: 400 })
    for (const res of [await send(), get('?check-inbox')]) assert.doesNotMatch(await res.text(), /data-visit="/)
    assert.deepEqual(counts, [])
  } finally {
    if (previous === undefined) delete process.env.TALLY_SECRET
    else process.env.TALLY_SECRET = previous
  }
})

test('each title of the plain page is drawn in the letters the page carries itself', async () => {
  for (const [query, face] of [['', TITLE_FACES.brainFood], ['?check-inbox', TITLE_FACES.inbox]] as const) {
    const html = await get(query).text()
    assert.ok(html.includes(face.src), 'the letters are in the page')
    const title = html.match(/<h1>([^<]+)<\/h1>/)![1].toUpperCase()
    for (const letter of title) assert.ok(face.letters.includes(letter), `"${letter}" in "${title}": add it in scripts/anton-caps.py`)
  }
})
