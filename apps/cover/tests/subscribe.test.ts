// The site takes no email address (27 December 2026): its own form told readers they had joined when Substack had not
// added them. Every way to subscribe goes to Substack's own page. A page opened before that change can still post an
// address here: it must be told the truth, and the address must go nowhere. Run: npm test.
import { afterEach, beforeEach, describe, test } from 'node:test'
import assert from 'node:assert/strict'
import { POST } from '../app/api/subscribe/route'
import { archiveUrl, sendingNow, sendingUntil } from '../lib/sending'

const realFetch = globalThis.fetch
const origin = 'https://home.makeyourmindup.ai'
let calls: string[] = []
let archive: () => Response | Promise<Response>

const subscribe = (url: unknown = 'https://www.makeyourmindup.ai/?from=mm&src=talk', email = 'reader@example.org') =>
  POST(new Request('https://www.makeyourmindup.ai/api/subscribe', {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, url, surface: 'site-first' }),
  }))

beforeEach(() => {
  calls = []
  archive = () => Response.json([])
  process.env.MYM_COUNTER_URL = 'https://counter.invalid'
  process.env.MYM_COUNTER_KEY = 'an-invented-scoped-key'
  globalThis.fetch = (async (url: string) => {
    calls.push(String(url))
    return String(url) === archiveUrl() ? archive() : new Response(null, { status: 204 })
  }) as typeof fetch
})
afterEach(() => {
  globalThis.fetch = realFetch
  delete process.env.MYM_COUNTER_URL
  delete process.env.MYM_COUNTER_KEY
})

describe('/api/subscribe', () => {
  test('an old page is told the request was not made, and nothing is sent or counted', async () => {
    const res = await subscribe()
    assert.equal(res.status, 503)
    assert.match(res.headers.get('cache-control') || '', /no-store/)
    assert.deepEqual(await res.json(), { ok: false, reason: 'unavailable', fallback: origin + '/subscribe' })
    assert.deepEqual(calls, [])
  })
  test("the way to Substack's page keeps the public campaign tags and never the address or a private query", async () => {
    const res = await subscribe('https://www.makeyourmindup.ai/?from=yt&src=qa&utm_content=piece-123-yt&utm_source=yt&utm_free=private&email=reader%40example.org#private')
    const fallback = new URL((await res.json()).fallback)
    assert.equal(fallback.origin + fallback.pathname, origin + '/subscribe')
    assert.deepEqual(Object.fromEntries(fallback.searchParams), { utm_content: 'piece-123-yt', utm_source: 'yt' })
  })
  test('ambiguous, private and offsite pages add nothing to the link', async () => {
    for (const url of ['https://www.makeyourmindup.ai/?utm_content=dup&utm_content=dup', 'https://www.makeyourmindup.ai/?utm_source=reader%40example.org',
      'https://elsewhere.invalid/?utm_source=yt', 'http://www.makeyourmindup.ai/?utm_source=yt', 'https://private@www.makeyourmindup.ai/?utm_source=yt', undefined, 7]) {
      assert.equal((await (await subscribe(url)).json()).fallback, origin + '/subscribe')
    }
  })
  test('a body that is not JSON gets the same plain answer', async () => {
    const res = await POST(new Request('https://www.makeyourmindup.ai/api/subscribe', { method: 'POST', body: 'email=reader@example.org' }))
    assert.equal(res.status, 503)
    assert.deepEqual(calls, [])
  })
})

test('Brain Food counts as sending only until its seven-day evidence expires', async () => {
  const issue = (daysAgo: number) => () => Response.json([{ title: 'Brain Food: Test',
    post_date: new Date(Date.now() - daysAgo * 86_400_000).toISOString(), canonical_url: origin + '/p/issue', type: 'newsletter' }])
  archive = issue(3)
  assert.ok(await sendingUntil() > Date.now())
  archive = issue(8)
  assert.equal(await sendingUntil(), 0)
  archive = () => new Response(null, { status: 500 })
  assert.equal(await sendingUntil(), 0)
})
test('a slow archive never holds the reader up', async () => {
  archive = () => new Promise(() => {})
  assert.equal(await sendingNow(20), false)
})
