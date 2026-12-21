// /api/subscribe with Substack mocked: a sign-up is counted only when Substack accepts it (showWelcome), by the from
// and src the reader landed with, and the email never reaches the counter. Run: npm test.
import { afterEach, beforeEach, describe, test } from 'node:test'
import assert from 'node:assert/strict'
import { POST } from '../app/api/subscribe/route'
import { doneLine } from '../lib/brain-food'
import { archiveUrl, sendingNow } from '../lib/sending'

const realFetch = globalThis.fetch
let counted: unknown[] = []
let posted: { first_url: string; current_url: string }
let substack: () => Response
let archive: () => Response | Promise<Response>
const brainFood = (daysAgo: number) => () =>
  Response.json([{ title: 'Brain Food: The week', post_date: new Date(Date.now() - daysAgo * 86_400_000).toISOString(), canonical_url: 'https://home.makeyourmindup.ai/p/brain-food', type: 'newsletter' }])

const subscribe = (url = 'https://www.makeyourmindup.ai/?from=mm&src=talk', email = 'reader@example.org') =>
  POST(new Request('https://www.makeyourmindup.ai/api/subscribe', {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, url, referrer: '' }),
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
    assert.match(doneLine(true), /lands on Saturday/)
    assert.doesNotMatch(doneLine(false), /Saturday|tomorrow|today/i)
  })
  test('a slow archive never holds the reader up', async () => {
    archive = () => new Promise(() => {})
    assert.equal(await sendingNow(20), false)
  })
})
