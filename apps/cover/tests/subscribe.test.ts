// /api/subscribe with Substack mocked: a sign-up is counted only when Substack accepts it (showWelcome), by the from
// and src the reader landed with, and the email never reaches the counter. Run: npm test.
import { afterEach, beforeEach, describe, test } from 'node:test'
import assert from 'node:assert/strict'
import { POST } from '../app/api/subscribe/route'

const realFetch = globalThis.fetch
let counted: unknown[] = []
let substack: () => Response

const subscribe = (url = 'https://www.makeyourmindup.ai/?from=mm&src=talk', email = 'reader@example.org') =>
  POST(new Request('https://www.makeyourmindup.ai/api/subscribe', {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, url, referrer: '' }),
  }))

beforeEach(() => {
  counted = []
  process.env.MYM_COUNTER_URL = 'https://counter.invalid'
  process.env.MYM_COUNTER_KEY = 'an-invented-scoped-key'
  substack = () => new Response(null, { status: 302, headers: { location: 'https://home.makeyourmindup.ai/?showWelcome=true' } })
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    if (String(url).startsWith('https://counter.invalid/')) {
      counted.push(JSON.parse(String(init.body)))
      return new Response(null, { status: 204 })
    }
    assert.equal(String(url), 'https://home.makeyourmindup.ai/api/v1/free?nojs=true')
    return substack()
  }) as typeof fetch
})
afterEach(() => {
  globalThis.fetch = realFetch
  delete process.env.MYM_COUNTER_URL
  delete process.env.MYM_COUNTER_KEY
})

describe('/api/subscribe', () => {
  test('an accepted sign-up is counted once, by from and src, with no email', async () => {
    const res = await subscribe()
    assert.deepEqual(await res.json(), { ok: true })
    assert.deepEqual(counted, [{ p_event: 'signup', p_from: 'mm', p_src: 'talk' }])
    assert.equal(JSON.stringify(counted).includes('reader@example.org'), false)
  })
  test('a sign-up from a page with no tags counts as from=mym, src=none', async () => {
    await subscribe('https://www.makeyourmindup.ai/')
    assert.deepEqual(counted, [{ p_event: 'signup', p_from: 'mym', p_src: 'none' }])
  })
  test('a refusal or an answer without showWelcome is not counted', async () => {
    substack = () => new Response('{}', { status: 400 })
    assert.equal((await subscribe()).status, 400)
    substack = () => new Response(null, { status: 302, headers: { location: 'https://home.makeyourmindup.ai/' } })
    assert.equal((await subscribe()).status, 502)
    substack = () => new Response('ok', { status: 200 })
    assert.equal((await subscribe()).status, 502)
    assert.deepEqual(counted, [])
  })
  test('a server-to-server POST (no browser, no referrer) whose url carries from=ig&src=dmb-1214 counts a sign-up from ig, src dmb-1214', async () => {
    // Growth's counted route posts from a server: a bare JSON body with no user agent, cookie or referrer. The route
    // reads from and src off the url it is given, exactly as it does for a reader on the page.
    const url = 'https://www.makeyourmindup.ai/?subscribe&from=ig&src=dmb-1214&utm_content=engine-2026-12-14-x-instagram'
    const res = await POST(new Request('https://www.makeyourmindup.ai/api/subscribe', {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: 'reader@example.org', url }),
    }))
    assert.equal(res.status, 200)
    assert.deepEqual(await res.json(), { ok: true })
    assert.deepEqual(counted, [{ p_event: 'signup', p_from: 'ig', p_src: 'dmb-1214' }])
  })
  test('a server-to-server POST that Substack refuses answers 400 with a fallback, and counts nothing', async () => {
    substack = () => new Response('{"errors":[{"msg":"invalid"}]}', { status: 400 })
    const url = 'https://www.makeyourmindup.ai/?subscribe&from=ig&src=dmb-1214&utm_content=engine-2026-12-14-x-instagram'
    const res = await POST(new Request('https://www.makeyourmindup.ai/api/subscribe', {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: 'reader@example.org', url }),
    }))
    assert.equal(res.status, 400)
    const body = (await res.json()) as { ok: boolean; reason: string; fallback: string }
    assert.equal(body.ok, false)
    assert.equal(body.reason, 'email')
    const fallback = new URL(body.fallback)
    assert.equal(fallback.origin + fallback.pathname, 'https://home.makeyourmindup.ai/subscribe')
    assert.equal(fallback.searchParams.get('email'), 'reader@example.org')
    assert.equal(fallback.searchParams.get('utm_content'), 'engine-2026-12-14-x-instagram')
    assert.deepEqual(counted, [])
  })
  test('a bad email never reaches Substack or the counter', async () => {
    const res = await subscribe(undefined, 'not-an-email')
    assert.equal(res.status, 400)
    assert.deepEqual(counted, [])
  })
  test('the reader is still told they are in when the counter is down', async () => {
    delete process.env.MYM_COUNTER_URL
    assert.deepEqual(await (await subscribe()).json(), { ok: true })
  })
})
