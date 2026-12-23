// The site counter (lib/tally.ts, app/api/tally/route.ts): counts only, through one increment-only function, behind a
// day token that tolerates the pages' revalidation and nothing older. Run: npm test.
import { afterEach, beforeEach, describe, test } from 'node:test'
import assert from 'node:assert/strict'
import { POST } from '../app/api/tally/route'
import { GET as beat } from '../app/api/beat/route'
import { dayOf, fromOf, isCrawler, recordCount, srcOf, summarise, tallyToken, tokenFresh, type Row } from '../lib/tally'

const SECRET = 'an-invented-secret-for-tests-only'
const BROWSER = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15'
const realFetch = globalThis.fetch
let calls: { url: string; init: RequestInit }[] = []
const saved = { ...process.env }

function post(body: unknown, ua = BROWSER) {
  return POST(new Request('https://www.makeyourmindup.ai/api/tally', {
    method: 'POST', headers: { 'content-type': 'application/json', 'user-agent': ua }, body: typeof body === 'string' ? body : JSON.stringify(body),
  }))
}
const today = () => tallyToken(SECRET, dayOf(new Date()))
const daysAgo = (n: number) => tallyToken(SECRET, dayOf(new Date(Date.now() - n * 86_400_000)))

beforeEach(() => {
  calls = []
  process.env.TALLY_SECRET = SECRET
  process.env.MYM_COUNTER_URL = 'https://counter.invalid'
  process.env.MYM_COUNTER_KEY = 'an-invented-scoped-key'
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    calls.push({ url: String(url), init })
    return new Response(null, { status: 204 })
  }) as typeof fetch
})
afterEach(() => {
  globalThis.fetch = realFetch
  for (const k of ['TALLY_SECRET', 'MYM_COUNTER_URL', 'MYM_COUNTER_KEY', 'MYM_COUNTER_APIKEY', 'CRON_SECRET']) {
    if (saved[k] === undefined) delete process.env[k]; else process.env[k] = saved[k]
  }
})

describe('the tally route', () => {
  test("a visit with today's token is counted once, through the one function, with counts only", async () => {
    const res = await post({ event: 'visit', from: 'li', src: 'week-post', token: today() })
    assert.equal(res.status, 204)
    assert.equal(calls.length, 1)
    assert.equal(calls[0].url, 'https://counter.invalid/rest/v1/rpc/mym_site_count')
    assert.deepEqual(JSON.parse(String(calls[0].init.body)), { p_event: 'visit', p_from: 'li', p_src: 'week-post' })
    assert.equal((calls[0].init.headers as Record<string, string>).authorization, 'Bearer an-invented-scoped-key')
  })
  test('an unknown event is refused, and so is an event only the server may count', async () => {
    for (const event of ['pageview', 'signup', 'go:upgrade', '', null]) {
      const res = await post({ event, from: 'mym', src: 'none', token: today() })
      assert.equal(res.status, 400, String(event))
    }
    assert.equal((await post('not json')).status, 400)
    assert.equal(calls.length, 0)
  })
  test("yesterday's token is accepted, because pages revalidate every 900 to 3600 seconds", async () => {
    assert.equal((await post({ event: 'visit', token: daysAgo(1) })).status, 204)
    assert.equal(calls.length, 1)
  })
  test('a token two days old is dropped quietly, and so is a forged one', async () => {
    assert.equal((await post({ event: 'visit', token: daysAgo(2) })).status, 204)
    assert.equal((await post({ event: 'visit', token: tallyToken('another-secret-entirely-xx', dayOf(new Date())) })).status, 204)
    assert.equal((await post({ event: 'visit' })).status, 204)
    assert.equal(calls.length, 0)
  })
  test('a crawler, a link preview or an empty user agent is dropped', async () => {
    for (const ua of ['Googlebot/2.1 (+http://www.google.com/bot.html)', 'facebookexternalhit/1.1', 'curl/8.4.0', 'Mozilla/5.0 HeadlessChrome/120', ''])
      assert.equal((await post({ event: 'visit', token: today() }, ua)).status, 204)
    assert.equal(calls.length, 0)
  })
  test('with no secret set the counter is off', async () => {
    delete process.env.TALLY_SECRET
    assert.equal((await post({ event: 'visit', token: today() })).status, 204)
    assert.equal(calls.length, 0)
  })
  test('an unknown from or src is counted as from=mym, src=none, never as itself', async () => {
    await post({ event: 'visit', from: 'evil', src: 'DROP TABLE', token: today() })
    assert.deepEqual(JSON.parse(String(calls[0].init.body)), { p_event: 'visit', p_from: 'mym', p_src: 'none' })
  })
})

describe('the daily beat', () => {
  const CRON = 'an-invented-cron-secret-for-tests'
  const call = (auth?: string) => beat(new Request('https://www.makeyourmindup.ai/api/beat', { headers: auth ? { authorization: auth } : {} }))
  test('the cron with its secret adds one beat, from mym and src cron', async () => {
    process.env.CRON_SECRET = CRON
    const res = await call(`Bearer ${CRON}`)
    assert.equal(res.status, 200)
    assert.equal(calls.length, 1)
    assert.deepEqual(JSON.parse(String(calls[0].init.body)), { p_event: 'beat', p_from: 'mym', p_src: 'cron' })
  })
  test('anyone else is refused, and with no secret set nothing is counted', async () => {
    process.env.CRON_SECRET = CRON
    assert.equal((await call()).status, 401)
    assert.equal((await call('Bearer not-the-secret')).status, 401)
    delete process.env.CRON_SECRET
    assert.equal((await call('Bearer ')).status, 503)
    assert.equal(calls.length, 0)
  })
  test('a page can never post a beat', async () => {
    assert.equal((await post({ event: 'beat', from: 'mym', src: 'cron', token: today() })).status, 400)
    assert.equal(calls.length, 0)
  })
})

describe('the counter rules', () => {
  test('from is one of the shared set; src is a short lower-case slug', () => {
    for (const f of ['mym', 'mm', 'ctrl', 'ask', 'bf', 'li', 'ig', 'fb', 'yt', 'tt', 'sn', 'welcome']) assert.equal(fromOf(f), f)
    assert.equal(fromOf('x'), 'mym'); assert.equal(fromOf(undefined), 'mym')
    assert.equal(srcOf('members'), 'members'); assert.equal(srcOf('a'.repeat(33)), 'none'); assert.equal(srcOf('Saved'), 'none')
  })
  test('a token is for one day only', () => {
    const now = new Date('2026-12-08T00:30:00Z')
    assert.equal(tokenFresh(tallyToken(SECRET, '2026-12-08'), SECRET, now), true)
    assert.equal(tokenFresh(tallyToken(SECRET, '2026-12-07'), SECRET, now), true)
    assert.equal(tokenFresh(tallyToken(SECRET, '2026-12-06'), SECRET, now), false)
    assert.equal(tokenFresh(tallyToken(SECRET, '2026-12-09'), SECRET, now), false)
  })
  test('a real browser is not a crawler', () => assert.equal(isCrawler(BROWSER), false))
  test('the counter never throws: no settings, a refusal or no answer all come back false', async () => {
    assert.equal(await recordCount({ event: 'visit', from: 'mym', src: 'none' }, {}), false)
    globalThis.fetch = (async () => { throw new Error('down') }) as typeof fetch
    assert.equal(await recordCount({ event: 'visit', from: 'mym', src: 'none' }), false)
  })
})

describe('reading the counts back', () => {
  const row = (day: string, n: number, event = 'visit', from_door = 'mym', src = 'none'): Row => ({ day, event, from_door, src, n })
  const beat = (day: string) => row(day, 1, 'beat', 'mym', 'cron')
  test('a day with no beat is missing; the first week is early, never suspect', () => {
    const rows = [beat('2026-12-01'), beat('2026-12-02'), beat('2026-12-04'), row('2026-12-01', 40), row('2026-12-02', 35), row('2026-12-03', 9), row('2026-12-04', 50), row('2026-12-04', 2, 'signup', 'li', 'week-post')]
    const s = summarise(rows, 4, '2026-12-04')
    // 3 Dec has visits but no beat: the counter's own proof is missing, so the day is not judged complete.
    assert.deepEqual(s.days.map((d) => d.flag), ['early', 'early', 'missing', 'early'])
    assert.equal(s.missing, 1); assert.equal(s.suspect, 0)
    assert.equal(s.visits, 134); assert.equal(s.signups, 2)
    // The beat is the counter's own row, never a reader: it is in no total.
    assert.equal(s.byEvent.beat, undefined); assert.equal(s.days[0].total, 40)
    assert.deepEqual(s.byFrom.li, { signup: 2 })
    assert.deepEqual(s.bySrc['week-post'], { signup: 2 })
  })
  test('a quiet day with a beat is zero, never missing', () => {
    const rows = [beat('2026-12-01'), beat('2026-12-02'), row('2026-12-01', 4)]
    const s = summarise(rows, 2, '2026-12-02')
    assert.deepEqual(s.days.map((d) => [d.flag, d.visits]), [['early', 4], ['early', 0]])
    assert.equal(s.missing, 0)
  })
  test('a day above 10 times its 7-day median is suspect', () => {
    const rows = Array.from({ length: 14 }, (_, i) => row(dayOf(new Date(Date.UTC(2026, 10, 20 + i))), 30))
    for (let i = 0; i < 16; i++) rows.push(beat(dayOf(new Date(Date.UTC(2026, 10, 20 + i)))))
    rows.push(row('2026-12-04', 301), row('2026-12-05', 299))
    const s = summarise(rows, 2, '2026-12-05')
    assert.deepEqual(s.days.map((d) => d.flag), ['suspect', 'ok'])
  })
  test('clicks add up every go event', () => {
    const s = summarise([beat('2026-12-04'), row('2026-12-04', 3, 'go:upgrade', 'mym', 'members'), row('2026-12-04', 2, 'go:subscribe', 'mm', 'talk')], 1, '2026-12-04')
    assert.equal(s.clicks, 5)
  })
})

test('the browser discards unknown, duplicate and address-bearing campaign fields before the counter request', async () => {
  const { sendTally } = await import('../components/TallyBeacon')
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'location')
  try {
    for (const [search, from, src] of [
      ['?from=yt&src=video-1', 'yt', 'video-1'],
      ['?from=person%40example.invalid&src=person%40example.invalid', 'mym', 'none'],
      ['?from=yt&from=li&src=first&src=another', 'mym', 'none'],
      ['?from=unknown&src=12345%3Fprivate', 'mym', 'none'],
    ]) {
      Object.defineProperty(globalThis, 'location', { configurable: true, value: { search } })
      sendTally('visit', 'local-token')
      const last = calls.at(-1)!
      assert.equal(last.url, '/api/tally')
      assert.deepEqual(JSON.parse(last.init.body as string), { event: 'visit', from, src, token: 'local-token' })
      assert.equal(last.init.referrerPolicy, 'no-referrer')
    }
    assert.equal(calls.length, 4)
  } finally {
    if (previous) Object.defineProperty(globalThis, 'location', previous)
    else Reflect.deleteProperty(globalThis, 'location')
  }
})
