// The one exit (lib/go.ts, app/go/[target]/route.ts): go:<target> counted by from and src, then a redirect with utm
// tags (and the link's own utm_content, when it is well formed). A target that is not open answers 404. Run: npm test.
import { afterEach, beforeEach, describe, test } from 'node:test'
import assert from 'node:assert/strict'
import { GET } from '../app/go/[target]/route'
import { goTarget, TARGETS } from '../lib/go'

const BROWSER = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'
const realFetch = globalThis.fetch
let calls: { url: string; body: unknown }[] = []

const go = (target: string, query = '', ua = BROWSER) =>
  GET(new Request(`https://www.makeyourmindup.ai/go/${target}${query}`, { headers: { 'user-agent': ua } }), { params: Promise.resolve({ target }) })

beforeEach(() => {
  calls = []
  process.env.MYM_COUNTER_URL = 'https://counter.invalid'
  process.env.MYM_COUNTER_KEY = 'an-invented-scoped-key'
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    calls.push({ url: String(url), body: JSON.parse(String(init.body)) })
    return new Response(null, { status: 204 })
  }) as typeof fetch
})
afterEach(() => {
  globalThis.fetch = realFetch
  delete process.env.MYM_COUNTER_URL
  delete process.env.MYM_COUNTER_KEY
})

describe('/go/<target>', () => {
  test('upgrade counts go:upgrade by from and src and sends the reader to the plans page with utm tags', async () => {
    const res = await go('upgrade', '?from=mym&src=members')
    assert.equal(res.status, 302)
    const to = new URL(res.headers.get('location')!)
    assert.equal(to.origin + to.pathname, 'https://home.makeyourmindup.ai/subscribe')
    assert.equal(to.searchParams.get('utm_source'), 'mym')
    assert.equal(to.searchParams.get('utm_medium'), 'members')
    assert.equal(to.searchParams.get('utm_campaign'), 'go-upgrade')
    assert.equal(res.headers.get('cache-control'), 'no-store')
    assert.deepEqual(calls.map((c) => c.body), [{ p_event: 'go:upgrade', p_from: 'mym', p_src: 'members' }])
  })
  test('subscribe opens the Brain Food sheet on the cover and carries from and src, so the sign-up counts by them', async () => {
    const res = await go('subscribe', '?from=mm&src=talk')
    const to = new URL(res.headers.get('location')!)
    assert.equal(to.origin, 'https://www.makeyourmindup.ai')
    assert.equal(to.searchParams.has('subscribe'), true)
    assert.equal(to.searchParams.get('from'), 'mm')
    assert.equal(to.searchParams.get('src'), 'talk')
    assert.deepEqual(calls.map((c) => c.body), [{ p_event: 'go:subscribe', p_from: 'mm', p_src: 'talk' }])
  })
  test('ctrl-start answers 404 while the hand-off switch is off, and counts nothing', async () => {
    assert.equal(TARGETS['ctrl-start'].open(), false)
    assert.equal((await go('ctrl-start', '?from=mym&src=saved')).status, 404)
    assert.equal(calls.length, 0)
  })
  test('an unknown target answers 404, including names that only look like properties', async () => {
    for (const t of ['nowhere', 'constructor', '__proto__', 'toString']) assert.equal((await go(t)).status, 404, t)
    assert.equal(calls.length, 0)
  })
  test('a crawler still gets the redirect but is not counted', async () => {
    const res = await go('upgrade', '?from=li&src=post', 'LinkedInBot/1.0')
    assert.equal(res.status, 302)
    assert.equal(calls.length, 0)
  })
  test('an unknown from or src is tagged from=mym, src=none', () => {
    const g = goTarget('upgrade', new URLSearchParams('from=elsewhere&src=<script>'))!
    assert.equal(g.from, 'mym'); assert.equal(g.src, 'none')
    assert.equal(new URL(g.location).searchParams.get('utm_source'), 'mym')
  })
  test('a Control Center post link keeps its utm_content through the exit and is still counted by from and src', async () => {
    const res = await go('subscribe', '?from=ig&src=dmb-1214&utm_content=engine-2026-12-14-x-instagram')
    assert.equal(res.status, 302)
    const to = new URL(res.headers.get('location')!)
    assert.equal(to.searchParams.get('utm_content'), 'engine-2026-12-14-x-instagram')
    assert.equal(to.searchParams.get('from'), 'ig')
    assert.equal(to.searchParams.get('src'), 'dmb-1214')
    assert.equal(to.searchParams.get('utm_source'), 'ig')
    assert.equal(to.searchParams.get('utm_medium'), 'dmb-1214')
    assert.equal(to.searchParams.get('utm_campaign'), 'go-subscribe')
    assert.deepEqual(calls.map((c) => c.body), [{ p_event: 'go:subscribe', p_from: 'ig', p_src: 'dmb-1214' }])
  })
  test('from=sn, Substack Notes, is counted as its own door', async () => {
    const res = await go('subscribe', '?from=sn&src=note-1&utm_content=engine-2026-12-14-notes')
    assert.equal(res.status, 302)
    assert.equal(new URL(res.headers.get('location')!).searchParams.get('utm_content'), 'engine-2026-12-14-notes')
    assert.deepEqual(calls.map((c) => c.body), [{ p_event: 'go:subscribe', p_from: 'sn', p_src: 'note-1' }])
  })
  test('a bad utm_content is dropped and the redirect still works', async () => {
    const bad = ['Engine-Post', 'a'.repeat(65), 'two words', 'https://elsewhere.example/x', '-leading', '']
    for (const value of bad) {
      calls = []
      const res = await go('subscribe', '?from=ig&src=dmb-1214&utm_content=' + encodeURIComponent(value))
      assert.equal(res.status, 302, value)
      const to = new URL(res.headers.get('location')!)
      assert.equal(to.searchParams.has('utm_content'), false, value)
      assert.equal(to.searchParams.get('utm_campaign'), 'go-subscribe', value)
      assert.deepEqual(calls.map((c) => c.body), [{ p_event: 'go:subscribe', p_from: 'ig', p_src: 'dmb-1214' }], value)
    }
    // The longest value the pattern admits, 64 characters, still travels.
    const longest = 'a'.repeat(64)
    assert.equal(new URL(goTarget('upgrade', new URLSearchParams('utm_content=' + longest))!.location).searchParams.get('utm_content'), longest)
  })
  test('the redirect still happens when the counter is down', async () => {
    globalThis.fetch = (async () => { throw new Error('down') }) as typeof fetch
    assert.equal((await go('upgrade', '?from=bf&src=footer')).status, 302)
  })
})
