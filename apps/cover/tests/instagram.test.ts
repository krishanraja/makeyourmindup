// The profile is already linked. A reader must reach the form without running the Edition.
import { afterEach, beforeEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { GET as go } from '../app/go/[target]/route'
import { CONFIG } from '../lib/content'

const mobile = 'Mozilla/5.0 (Linux; Android 14; wv) Chrome/135 Mobile Safari/537.36 Instagram 378 Android'
const base = CONFIG.siteUrl
const profile = '?from=ig&src=bio'
const enter = (q = profile, ua = mobile, method = 'GET', headers = {}) =>
  go(new Request(base + '/go/subscribe' + q, { method, headers: { 'user-agent': ua, ...headers } }), { params: Promise.resolve({ target: 'subscribe' }) })
const realFetch = globalThis.fetch
const realURL = process.env.MYM_COUNTER_URL
const realKey = process.env.MYM_COUNTER_KEY
let calls: unknown[], response: () => Promise<Response>
beforeEach(() => {
  calls = []
  process.env.MYM_COUNTER_URL = 'https://counter.invalid'
  process.env.MYM_COUNTER_KEY = 'fixture-only'
  response = async () => new Response(null, { status: 204 })
  globalThis.fetch = (async (url, init) => {
    assert.equal(String(url), 'https://counter.invalid/rest/v1/rpc/mym_site_count')
    calls.push(JSON.parse(String(init?.body)))
    return response()
  }) as typeof fetch
})
afterEach(() => {
  globalThis.fetch = realFetch
  if (realURL === undefined) delete process.env.MYM_COUNTER_URL
  else process.env.MYM_COUNTER_URL = realURL
  if (realKey === undefined) delete process.env.MYM_COUNTER_KEY
  else process.env.MYM_COUNTER_KEY = realKey
})
test('the Instagram profile delivers usable HTML on the first www response, including when opened outside the app', async () => {
  for (const ua of [mobile, 'Mozilla/5.0 AppleWebKit Safari/605.1.15']) {
    const res = await enter(profile, ua)
    assert.equal(res.status, 200)
    assert.equal(res.headers.get('location'), null)
    assert.match(res.headers.get('content-type') || '', /^text\/html/)
    assert.match(res.headers.get('cache-control') || '', /no-store/)
    assert.equal(res.headers.get('set-cookie'), null)
    const html = await res.text()
    assert.match(html, /<use href="#oneline"/)
    assert.doesNotMatch(html, /<(?:link|img)\b/)
    assert.match(html, /<form[^>]*method="post"[^>]*action="\/subscribe"/)
    assert.match(html, /<input[^>]*type="email"[^>]*name="email"[^>]*required/)
    assert.match(html, /href="\/privacy"/)
    assert.match(html, /from=ig&amp;src=bio/)
    assert.doesNotMatch(html, /<script[^>]*src=|_next\/|splash-on|every saturday/i)
    assert.ok(Buffer.byteLength(html) < 16 * 1024)
  }
  assert.deepEqual(calls, Array(2).fill({ p_event: 'go:subscribe', p_from: 'ig', p_src: 'bio' }))
})
test('a slow or unavailable count cannot keep the profile blank', async () => {
  let finish!: (value: Response) => void
  response = () => new Promise(resolve => { finish = resolve })
  const timeout = AbortSignal.timeout(400)
  try {
    const res = await Promise.race([enter(), new Promise<never>((_, reject) =>
      timeout.addEventListener('abort', () => reject(Error('The link waited for the counter'))))])
    assert.equal(res.status, 200)
    assert.equal(calls.length, 1)
  } finally { finish?.(new Response(null, { status: 503 })) }
})
test('previews, prefetches and HEAD never add a click', async () => {
  await enter(profile, 'facebookexternalhit/1.1')
  await enter(profile, 'curl/8.0')
  await enter(profile, mobile, 'HEAD')
  await enter(profile, mobile, 'GET', { purpose: 'prefetch' })
  await enter(profile, mobile, 'GET', { 'sec-purpose': 'prefetch;prerender' })
  assert.deepEqual(calls, [])
})
test('only validated tags survive a profile or Story link, even with URL decoration', async () => {
  const res = await enter(profile + '&utm_content=slot-12-ig&fbclid=discard_me&email=reader%40example.invalid&next=badhost')
  const html = await res.text()
  assert.match(html, /utm_content=slot-12-ig/)
  assert.match(html, /utm_source=ig&amp;utm_medium=bio&amp;utm_campaign=go-subscribe/)
  assert.doesNotMatch(html, /fbclid|discard_me|reader%40|badhost|example.invalid/)
  assert.deepEqual(calls, [{ p_event: 'go:subscribe', p_from: 'ig', p_src: 'bio' }])
  const other = await enter('?from=mm&src=talk')
  assert.equal(other.status, 302)
  assert.equal(new URL(other.headers.get('location')!).searchParams.get('from'), 'mm')
})
