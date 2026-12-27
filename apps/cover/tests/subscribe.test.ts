// /api/subscribe with Substack mocked: a sign-up is counted only when Substack accepts it (showWelcome), by the from
// and src the reader landed with, and the email never reaches the counter. Run: npm test.
import { afterEach, beforeEach, describe, test } from 'node:test'
import assert from 'node:assert/strict'
import { POST } from '../app/api/subscribe/route'
import { doneLine } from '../lib/brain-food'
import { archiveUrl, sendingNow } from '../lib/sending'

const realFetch = globalThis.fetch
let counted: { p_event: string; p_from: string; p_src: string }[] = []
let posted: { first_url: string; current_url: string }
let substack: () => Response
let archive: () => Response | Promise<Response>
const brainFood = (daysAgo: number) => () =>
  Response.json([{ title: 'Brain Food: The week', post_date: new Date(Date.now() - daysAgo * 86_400_000).toISOString(), canonical_url: 'https://home.makeyourmindup.ai/p/brain-food', type: 'newsletter' }])

const subscribe = (url = 'https://www.makeyourmindup.ai/?from=mm&src=talk', email = 'reader@example.org', surface?: unknown) =>
  POST(new Request('https://www.makeyourmindup.ai/api/subscribe', {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, url, referrer: '', surface }),
  }))

beforeEach(() => {
  counted = []
  archive = () => Response.json([])
  process.env.MYM_COUNTER_URL = 'https://counter.invalid'
  process.env.MYM_COUNTER_KEY = 'an-invented-scoped-key'
  substack = () => new Response(null, { status: 302, headers: { location: 'https://home.makeyourmindup.ai/?showWelcome=true' } })
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    if (String(url).startsWith('https://counter.invalid/')) {
      counted.push(JSON.parse(String(init.body)))
      return new Response(null, { status: 204 })
    }
    if (String(url) === archiveUrl()) return archive()
    assert.equal(String(url), 'https://home.makeyourmindup.ai/api/v1/free?nojs=true')
    posted = JSON.parse(String(init.body))
    return substack()
  }) as typeof fetch
})
afterEach(() => {
  globalThis.fetch = realFetch
  delete process.env.MYM_COUNTER_URL
  delete process.env.MYM_COUNTER_KEY
})

describe('/api/subscribe', () => {
  test('the same story reaches Substack on acceptance and fallback without a second sign-up count', async () => {
    const tag = 'piece-12345678-1234-4234-9234-123456789abc-youtube'
    const url = 'https://www.makeyourmindup.ai/?subscribe&from=yt&src=mon-1214-12345678&utm_content=' + tag
    await subscribe(url)
    assert.equal(posted.first_url, url)
    assert.equal(posted.current_url, url)
    substack = () => new Response(null, { status: 503 })
    const fallback = await (await subscribe(url)).json()
    assert.equal(new URL(fallback.fallback).searchParams.get('utm_content'), tag)
    assert.deepEqual(counted, [{ p_event: 'signup', p_from: 'yt', p_src: 'mon-1214-12345678' }])
  })
  test('an accepted sign-up is counted once, by from and src, with no email', async () => {
    const res = await subscribe()
    assert.deepEqual(await res.json(), { ok: true, sending: false })
    assert.deepEqual(counted, [{ p_event: 'signup', p_from: 'mm', p_src: 'talk' }])
    assert.equal(JSON.stringify(counted).includes('reader@example.org'), false)
  })
  test('a sign-up from a page with no tags counts as from=mym, src=none', async () => {
    await subscribe('https://www.makeyourmindup.ai/')
    assert.deepEqual(counted, [{ p_event: 'signup', p_from: 'mym', p_src: 'none' }])
  })
  test('an untagged sign-up counts under the form it came from, and only a known form', async () => {
    const page = 'https://www.makeyourmindup.ai/'
    for (const surface of ['site-first', 'site-sheet', 'site-end', 'reader@example.org', 'dmb-1214', ['site-end'], undefined]) {
      await subscribe(page, undefined, surface)
    }
    assert.deepEqual(counted.map(c => c.p_src), ['site-first', 'site-sheet', 'site-end', 'none', 'none', 'none', 'none'])
    assert.ok(counted.every(c => c.p_from === 'mym'))
    assert.equal(JSON.stringify(posted).includes('site-'), false)
  })
  test('a tagged arrival keeps its own door and source, whichever form it used', async () => {
    for (const tags of ['from=ig&src=bio', 'from=mm', 'src=th-bio']) {
      await subscribe('https://www.makeyourmindup.ai/?' + tags, undefined, 'site-sheet')
    }
    assert.deepEqual(counted.map(c => [c.p_from, c.p_src]), [['ig', 'bio'], ['mm', 'none'], ['mym', 'th-bio']])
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
  test('a bad email never reaches Substack or the counter', async () => {
    const res = await subscribe(undefined, 'not-an-email')
    assert.equal(res.status, 400)
    assert.deepEqual(counted, [])
  })
  test('the reader is still told they are in when the counter is down', async () => {
    delete process.env.MYM_COUNTER_URL
    assert.deepEqual(await (await subscribe()).json(), { ok: true, sending: false })
  })
  test('Saturday is promised only while Brain Food is sending', async () => {
    archive = brainFood(2)
    assert.deepEqual(await (await subscribe()).json(), { ok: true, sending: true })
    archive = brainFood(9)
    assert.deepEqual(await (await subscribe()).json(), { ok: true, sending: false })
    archive = () => new Response(null, { status: 500 })
    assert.deepEqual(await (await subscribe()).json(), { ok: true, sending: false })
    // Acceptance is not a subscription: Substack can still ask the reader to confirm by email.
    for (const sending of [true, false]) assert.match(doneLine(sending), /asks you to confirm your email address/)
    assert.doesNotMatch(doneLine(false), /Saturday|tomorrow|today/i)
  })
  test('a slow archive never holds the reader up', async () => {
    archive = () => new Promise(() => {})
    assert.equal(await sendingNow(20), false)
  })
})

describe('an acceptance is explicit and private', () => {
  const origin = 'https://home.makeyourmindup.ai'
  test('a single exact welcome from the publication, including a relative redirect, is required', async () => {
    for (const location of [
      'https://other.invalid/?showWelcome=true', origin + '/?showWelcome=true-pending',
      origin + '/?showWelcome=true&showWelcome=false', origin + '/#/?showWelcome=true',
      'https://name@home.makeyourmindup.ai/?showWelcome=true', 'http://home.makeyourmindup.ai/?showWelcome=true',
    ]) {
      substack = () => new Response(null, { status: 302, headers: { location } })
      assert.equal((await subscribe()).status, 502, location)
    }
    assert.equal(counted.length, 0)
    substack = () => new Response(null, { status: 303, headers: { location: '/?showWelcome=true' } })
    assert.equal((await subscribe()).status, 200)
    assert.equal(counted.length, 1)
  })
  test('a redirect to retry a POST, a query on the API itself or an unrelated path is unconfirmed', async () => {
    for (const [status, location] of [
      [301, '/?showWelcome=true'], [307, '/?showWelcome=true'], [308, '/?showWelcome=true'],
      [302, '?showWelcome=true'], [302, '/sign-in?showWelcome=true'], [303, '/p/help?showWelcome=true'],
    ] as const) {
      substack = () => new Response(null, { status, headers: { location } })
      assert.equal((await subscribe()).status, 502, status + ' ' + location)
    }
    assert.equal(counted.length, 0)
  })
  test('an address or private query never appears in the landing, referrer or fallback', async () => {
    const url = 'https://www.makeyourmindup.ai/?subscribe&from=yt&src=qa&utm_content=piece-123-yt&utm_source=yt&utm_medium=qa&utm_campaign=go-subscribe&utm_free=private&email=reader%40example.org#private'
    substack = () => new Response(null, { status: 503 })
    const request = new Request('https://www.makeyourmindup.ai/api/subscribe', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'reader@example.org', url, referrer: 'https://example.org/private?token=private' }),
    })
    const result = await POST(request)
    const { fallback } = await result.json()
    assert.equal(result.status, 502)
    assert.match(result.headers.get('cache-control') || '', /no-store/)
    assert.equal(posted.first_url, url.split('&utm_free')[0])
    assert.equal(posted.current_url, posted.first_url)
    assert.doesNotMatch(JSON.stringify({ ...posted, email: undefined, fallback }), /reader|private|token|%40/i)
    assert.equal(new URL(fallback).origin, origin)
    assert.equal(new URL(fallback).searchParams.get('utm_content'), 'piece-123-yt')
    assert.equal(counted.length, 0)
  })
  test('ambiguous or private campaign fields are removed and never copied to the handoff', async () => {
    substack = () => new Response(null, { status: 400 })
    for (const suffix of ['?utm_content=dup&utm_content=dup', '?utm_content=reader%40example.org', '?utm_source=reader%40example.org']) {
      const { fallback } = await (await subscribe('https://www.makeyourmindup.ai/' + suffix)).json()
      assert.equal(posted.first_url, 'https://www.makeyourmindup.ai/')
      assert.equal(fallback, origin + '/subscribe')
    }
    assert.equal(counted.length, 0)
  })
  test('offsite, insecure, credentialled and private paths do not travel', async () => {
    for (const url of ['https://elsewhere.invalid/?from=yt', 'http://www.makeyourmindup.ai/?from=yt',
      'https://private@www.makeyourmindup.ai/?from=yt', 'https://www.makeyourmindup.ai/members/private']) {
      await subscribe(url)
      assert.equal(posted.first_url, 'https://www.makeyourmindup.ai/')
    }
  })
  test('an outage is unconfirmed, never retried automatically or counted', async () => {
    let attempts = 0
    substack = () => { attempts++; throw new Error('offline') }
    const response = await subscribe()
    assert.equal(response.status, 502)
    assert.deepEqual(await response.json(), { ok: false, reason: 'unavailable', fallback: origin + '/subscribe' })
    assert.equal(attempts, 1)
    assert.equal(counted.length, 0)
  })
})

test('a welcome can update the open page only until its seven-day evidence expires', async () => {
  const last = Date.now() - 3 * 86_400_000
  archive = () => Response.json([{ title: 'Brain Food: Test', post_date: new Date(last).toISOString(),
    canonical_url: 'https://home.makeyourmindup.ai/p/issue' }])
  const response = await subscribe()
  assert.equal(Number(response.headers.get('x-brain-food-until')), last + 7 * 86_400_000 + 1)
  archive = brainFood(8)
  assert.equal((await subscribe()).headers.get('x-brain-food-until'), null)
})
