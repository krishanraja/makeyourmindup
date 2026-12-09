// The week's question card (lib/q.ts, lib/utm.ts, app/q): the one link for the bios, the video close and the weekly
// LinkedIn post. Brain Food's question, its three stories with Save, and the sign-up; q_open and signup counted by
// from, with src=q. Run: npm test.
import { afterEach, beforeEach, describe, test } from 'node:test'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import fixture from '../content/edition-snapshot.json'
import { POST as tallyPost } from '../app/api/tally/route'
import { GET as qImage } from '../app/q/opengraph-image/route'
import { GET as qDateImage } from '../app/q/[date]/opengraph-image/route'
import { SITEMAP_PAGES } from '../lib/discovery'
import { CONFIG, SITE } from '../lib/content'
import { story } from '../lib/edition'
import { parseSnapshot, type Item } from '../lib/hub'
import {
  QUESTION_MAX, asQuestion, brainFoodIn, dayOf, editionFor, linkedinDraft, loadQ, postSlug, qCardText, qMeta, qSnapshot,
  readBrainFood, subjectQuestion, threadQuestion, weekQuestion,
} from '../lib/q'
import { FROM as TALLY_FROM, dayOf as tallyDay, qTest, summarise, tallyToken } from '../lib/tally'
import { CHANNELS, FROM, channelOf, qPath, qUrl, withSrc } from '../lib/utm'

const DAY = 86_400_000
const daysAgo = (n: number) => dayOf(new Date(Date.now() - n * DAY))
const QUESTION = 'Who gets paid when a model learns from a song?'
const THREAD = 'Who gets paid when a model learns from a song\u2019s writer?'
const realFetch = globalThis.fetch
const saved = { ...process.env }

/** A Substack archive post, as its archive API answers. */
const archived = (title: string, day: string, slug: string) => ({
  title, canonical_url: `https://home.makeyourmindup.ai/p/${slug}`, post_date: day + 'T13:00:00.000Z', subtitle: 'The week, in one email.',
})
/** A Brain Food body as growth types it (jobs/edition.md, step 5): the opener, In this edition, then the thread. */
const BODY = '<p>Morning.</p><h4>In this edition</h4><p>One question.</p>' +
  '<h2>Who gets paid when a model learns from a song&#8217;s writer?</h2><p>The claim.</p><h3>Is the news any better?</h3>'

type Route = (url: string) => Response | Promise<Response>
function serve(route: Route) {
  globalThis.fetch = (async (input: string | URL | Request) => route(String(input instanceof Request ? input.url : input))) as typeof fetch
}
const json = (x: unknown) => Response.json(x)
const missing = () => new Response(null, { status: 404 })

afterEach(() => {
  globalThis.fetch = realFetch
  for (const k of ['TALLY_SECRET', 'MYM_COUNTER_URL', 'MYM_COUNTER_KEY']) {
    if (saved[k] === undefined) delete process.env[k]
    else process.env[k] = saved[k]
  }
})

describe('the shared from set and the links (lib/utm.ts)', () => {
  test('one from set: the counter reads the same list, and every social channel is in it', () => {
    assert.equal(TALLY_FROM, FROM)
    assert.deepEqual([...CHANNELS], ['li', 'ig', 'fb', 'yt', 'tt'])
    for (const c of CHANNELS) assert.ok((FROM as readonly string[]).includes(c))
  })

  test('from is validated: only a social channel is a channel', () => {
    for (const c of CHANNELS) assert.equal(channelOf(c), c)
    for (const raw of ['bf', 'mym', 'LI', 'x', 'threads', '', null, undefined, 'li ', 'li&src=x']) assert.equal(channelOf(raw), null, String(raw))
  })

  test('the card links: /q and /q/<date>, with ?from=<channel>', () => {
    assert.equal(qUrl(CONFIG.siteUrl, 'ig'), 'https://www.makeyourmindup.ai/q?from=ig')
    assert.equal(qUrl(CONFIG.siteUrl, 'li', '2026-12-12'), 'https://www.makeyourmindup.ai/q/2026-12-12?from=li')
    assert.equal(qUrl(CONFIG.siteUrl, null), 'https://www.makeyourmindup.ai/q')
    assert.equal(qPath(), '/q')
    assert.throws(() => qPath('2026-02-30'))
    assert.throws(() => qPath('12/12/2026'))
  })

  test('a sign-up on the card keeps the channel it came from and names the card as its surface', () => {
    assert.equal(withSrc('https://www.makeyourmindup.ai/q?from=ig#top', 'q'), 'https://www.makeyourmindup.ai/q?from=ig&src=q')
    assert.equal(withSrc('https://www.makeyourmindup.ai/q/2026-12-12?from=li&src=bio', 'q'), 'https://www.makeyourmindup.ai/q/2026-12-12?from=li&src=q')
    assert.equal(withSrc('not a url', 'q'), 'not a url')
  })
})

describe('q_open is counted by from, through the tally route', () => {
  const SECRET = 'an-invented-secret-for-tests-only'
  const BROWSER = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'
  let calls: unknown[] = []
  beforeEach(() => {
    calls = []
    process.env.TALLY_SECRET = SECRET
    process.env.MYM_COUNTER_URL = 'https://counter.invalid'
    process.env.MYM_COUNTER_KEY = 'an-invented-scoped-key'
    globalThis.fetch = (async (_: string, init: RequestInit) => {
      calls.push(JSON.parse(String(init.body)))
      return new Response(null, { status: 204 })
    }) as typeof fetch
  })
  const post = (body: unknown) =>
    tallyPost(new Request('https://www.makeyourmindup.ai/api/tally', { method: 'POST', headers: { 'user-agent': BROWSER }, body: JSON.stringify(body) }))

  test('an arrival from Instagram is q_open, from=ig, src=q; an unknown from is counted as mym', async () => {
    const token = tallyToken(SECRET, tallyDay(new Date()))
    assert.equal((await post({ event: 'q_open', from: 'ig', src: 'q', token })).status, 204)
    assert.equal((await post({ event: 'q_open', from: 'myspace', src: 'q', token })).status, 204)
    assert.deepEqual(calls, [
      { p_event: 'q_open', p_from: 'ig', p_src: 'q' },
      { p_event: 'q_open', p_from: 'mym', p_src: 'q' },
    ])
  })

  test('a sign-up is still the server\'s to count: a page cannot post one', async () => {
    const token = tallyToken(SECRET, tallyDay(new Date()))
    assert.equal((await post({ event: 'signup', from: 'ig', src: 'q', token })).status, 400)
    assert.deepEqual(calls, [])
  })

  test('the seven-day test reads social q_open and social sign-ups, and a missing day is unknown', () => {
    const today = '2026-12-28'
    const rows = Array.from({ length: 7 }, (_, k) => ({ day: dayOf(new Date(Date.parse(today) - k * DAY)), event: 'q_open', from_door: k % 2 ? 'ig' : 'li', src: 'q', n: 5 }))
    const beats = rows.map((r) => ({ day: r.day, event: 'beat', from_door: 'mym', src: 'cron', n: 1 }))
    const s = summarise([...beats, ...rows, { day: today, event: 'signup', from_door: 'ig', src: 'q', n: 3 }, { day: today, event: 'q_open', from_door: 'bf', src: 'q', n: 40 }], 7, today)
    assert.equal(s.missing, 0)
    assert.equal(s.qOpens, 75)
    assert.equal(s.socialQOpens, 35)
    assert.equal(s.socialSignups, 3)
    assert.equal(qTest(s), 'pass')
    assert.equal(qTest({ ...s, socialSignups: 0 }), 'kill')
    assert.equal(qTest({ ...s, socialQOpens: 9 }), 'kill')
    assert.equal(qTest({ ...s, socialQOpens: 20 }), 'hold')
    assert.equal(qTest({ ...s, missing: 1 }), 'unknown')
  })
})

describe("the week's question", () => {
  test('a question is one line ending in a question mark, no longer than the edition allows', () => {
    assert.equal(asQuestion('  Who   gets paid? '), 'Who gets paid?')
    assert.equal(asQuestion('No question here.'), null)
    assert.equal(asQuestion('A'.repeat(QUESTION_MAX) + '?'), null)
    assert.equal(asQuestion('<b>Bold?</b>'), null)
    assert.equal(asQuestion(42), null)
  })

  test("the thread question is Brain Food's first heading that is a question, entities decoded", () => {
    assert.equal(threadQuestion(BODY), THREAD)
    assert.equal(threadQuestion('<h2>In this edition</h2><p>Why?</p>'), null)
    assert.equal(threadQuestion(null), null)
  })

  test('the subject stands in only when it is the question itself', () => {
    assert.equal(subjectQuestion('Brain Food: ' + QUESTION), QUESTION)
    assert.equal(subjectQuestion('Brain Food: the week in music'), null)
    assert.equal(subjectQuestion(QUESTION), null)
  })

  test('the week is the 7 days up to its date: the newest Brain Food in them, nothing else', () => {
    const posts = [
      { title: 'Brain Food: older', link: 'https://x/p/a', date: '2026-12-05T13:00:00Z', blurb: '' },
      { title: 'Brain Food: newer', link: 'https://x/p/b', date: '2026-12-12T13:00:00Z', blurb: '' },
      { title: 'A piece', link: 'https://x/p/c', date: '2026-12-13T09:00:00Z', blurb: '' },
    ]
    assert.equal(brainFoodIn(posts, '2026-12-12')?.title, 'Brain Food: newer')
    assert.equal(brainFoodIn(posts, '2026-12-18')?.title, 'Brain Food: newer')
    assert.equal(brainFoodIn(posts, '2026-12-11')?.title, 'Brain Food: older')
    assert.equal(brainFoodIn(posts, '2026-12-19'), null)
    assert.equal(brainFoodIn(posts, '2026-12-04'), null)
    assert.equal(brainFoodIn(posts, 'soon'), null)
    assert.equal(postSlug('https://home.makeyourmindup.ai/p/brain-food-12?utm_source=x'), 'brain-food-12')
    assert.equal(postSlug('https://home.makeyourmindup.ai/about'), null)
  })

  test('read live: the post body, else the subject, else nothing; any failure is nothing', async () => {
    const week = '2026-12-12'
    const archive = [archived('Brain Food: ' + QUESTION, week, 'brain-food-1'), archived('A piece', week, 'a-piece')]
    const seen: string[] = []
    const body: Route = (url) => (seen.push(url), url.includes('/api/v1/archive') ? json(archive) : url.endsWith('/api/v1/posts/brain-food-1') ? json({ body_html: BODY }) : missing())
    const read = (route: Route) => readBrainFood(week, (async (u: string) => route(String(u))) as typeof fetch)
    assert.deepEqual(await read(body), { question: THREAD, link: 'https://home.makeyourmindup.ai/p/brain-food-1', date: week + 'T13:00:00.000Z' })
    assert.ok(seen[0].startsWith('https://home.makeyourmindup.ai/api/v1/archive'))
    assert.equal((await read((url) => (url.includes('/archive') ? json(archive) : missing())))?.question, QUESTION)
    const plain = [archived('Brain Food: the week in music', week, 'bf')]
    assert.equal(await read((url) => (url.includes('/archive') ? json(plain) : json({ body_html: '<p>No heading</p>' }))), null)
    assert.equal(await read(() => missing()), null)
    assert.equal(await read(() => json({ nothing: true })), null)
    assert.equal(await read(() => { throw new Error('offline') }), null)
  })

  test("the fallback: Brain Food's question first, then the edition's own, then none", () => {
    const snapshot = parseSnapshot(fixture)
    const asked = snapshot.items.find((i) => i.question) as Item
    const plain = snapshot.items.find((i) => !i.question) as Item
    const three = [story(plain, false), story(asked, false)]
    assert.deepEqual(weekQuestion({ question: QUESTION, link: 'https://x/p/a', date: '2026-12-12' }, three), { text: QUESTION, source: 'brain-food', link: 'https://x/p/a' })
    assert.deepEqual(weekQuestion(null, three), { text: asked.question, source: 'edition' })
    assert.deepEqual(weekQuestion({ question: 'not a question', link: 'https://x/p/a', date: '2026-12-12' }, three), { text: asked.question, source: 'edition' })
    assert.equal(weekQuestion(null, [story(plain, false)]), null)
  })

  test("a week's card shows the newest edition in its 7 days", () => {
    const dates = ['2026-12-03', '2026-12-11', '2026-12-04', 'not a date']
    assert.equal(editionFor(dates, '2026-12-12'), '2026-12-11')
    assert.equal(editionFor(dates, '2026-12-10'), '2026-12-04')
    assert.equal(editionFor(dates, '2026-12-19'), null)
    assert.equal(editionFor(dates, '2026-12-02'), null)
  })
})

describe('the card, from the fixture edition', () => {
  const week = daysAgo(0)
  const archive = [archived('Brain Food: ' + QUESTION, daysAgo(1), 'brain-food-1')]
  // The hub answers with the fixture edition, dated as asked; Substack's archive and the post answer for Brain Food;
  // everything else (the newsstand's feed, the catalogue) is down, which the card must survive.
  const hub = (date: string, brainFood = true): Route => (url) => {
    const u = new URL(url)
    if (u.pathname === '/api/hub/today') {
      if (u.searchParams.get('archive')) return json({ ok: true, dates: [date] })
      return json({ ...fixture, edition_date: u.searchParams.get('date') || date })
    }
    if (brainFood && u.pathname === '/api/v1/archive' && u.searchParams.get('limit') === '50') return json(archive)
    if (brainFood && u.pathname === '/api/v1/posts/brain-food-1') return json({ body_html: BODY })
    return missing()
  }

  test("this week's card: Brain Food's question over the edition's three, each one savable", async () => {
    serve(hub(daysAgo(1)))
    const q = (await loadQ())!
    assert.equal(q.isFixture, false)
    assert.equal(q.three.length, 3)
    assert.deepEqual(q.question, { text: THREAD, source: 'brain-food', link: 'https://home.makeyourmindup.ai/p/brain-food-1' })
    assert.equal(q.week, week)
    // What the page hands the browser holds only the three's stories.
    const small = qSnapshot(q.snapshot, q.three)
    const ids = new Set(q.three.map((s) => s.item.id))
    assert.ok(small.items.length >= 2 && small.items.every((i) => ids.has(i.id)))
    assert.deepEqual([small.trends, small.week_cards, small.pieces], [[], [], []])
    assert.equal(small.edition_date, q.snapshot.edition_date)
  })

  test('with no Brain Food read, the edition\'s own question stands in', async () => {
    serve(hub(daysAgo(1), false))
    const q = (await loadQ())!
    assert.equal(q.question?.source, 'edition')
    assert.ok(q.question?.text.endsWith('?'))
  })

  test('with the hub down, the card shows the labelled fixture edition, which cannot be saved from', async () => {
    serve(() => missing())
    const q = (await loadQ())!
    assert.equal(q.isFixture, true)
    assert.equal(q.three.length, 3)
  })

  test("a week's own card: its edition in its 7 days; a date to come, not real or with no edition is no card", async () => {
    serve(hub(daysAgo(2)))
    const q = (await loadQ(week))!
    assert.equal(q.date, daysAgo(2))
    assert.equal(q.question?.source, 'brain-food')
    assert.equal(await loadQ(daysAgo(-2)), null)
    assert.equal(await loadQ('2026-02-30'), null)
    serve(hub(daysAgo(20)))
    assert.equal(await loadQ(week), null)
  })

  test('the share image is the question on the house card, 1200 by 630, and a week with no card has none', async () => {
    serve(hub(daysAgo(1)))
    const meta = await sharp(Buffer.from(await (await qImage()).arrayBuffer())).metadata()
    assert.deepEqual([meta.format, meta.width, meta.height], ['png', 1200, 630])
    const dated = await qDateImage(new Request('https://www.makeyourmindup.ai/'), { params: Promise.resolve({ date: week }) })
    assert.equal(dated.status, 200)
    assert.equal((await qDateImage(new Request('https://www.makeyourmindup.ai/'), { params: Promise.resolve({ date: '2099-01-01' }) })).status, 404)
    const text = qCardText({ text: QUESTION, source: 'brain-food' }, [], SITE.q.kicker)
    assert.equal(text.headline, QUESTION)
    assert.equal(text.label, 'Brain Food / ' + SITE.q.kicker)
  })
})

describe('kept out of search, and the LinkedIn draft', () => {
  test('the card is noindex, has its own image, and is never in the sitemap', () => {
    const meta = qMeta('/q/2026-12-12', { text: QUESTION, source: 'brain-food' }, SITE.q.heading, SITE.q.description, '/q/2026-12-12/opengraph-image')
    assert.deepEqual(meta.robots, { index: false, follow: true })
    assert.equal(meta.alternates?.canonical, '/q/2026-12-12')
    assert.ok(String(meta.title).startsWith(QUESTION))
    assert.ok(!SITEMAP_PAGES.some((p) => p === '/q' || p.startsWith('/q/')))
  })

  test('the draft is the question, one line and the link in the first comment, only for a question Brain Food asked', () => {
    const draft = linkedinDraft({ text: QUESTION, source: 'brain-food' }, '2026-12-12')!
    assert.ok(draft.post.startsWith(QUESTION + '\n\n'))
    assert.ok(!draft.post.includes('http'), 'the link goes in the first comment, not the post')
    assert.equal(draft.comment, 'https://www.makeyourmindup.ai/q/2026-12-12?from=li')
    assert.ok(!/[\u2014\u2013]/.test(draft.post + draft.comment), 'no em or en dash')
    assert.equal(linkedinDraft({ text: QUESTION, source: 'edition' }, '2026-12-12'), null)
    assert.equal(linkedinDraft(null, '2026-12-12'), null)
    assert.equal(linkedinDraft({ text: QUESTION, source: 'brain-food' }, 'Saturday'), null)
  })

  test('the card words are plain: no em dash, and the questions stay inside the limit', () => {
    for (const [k, v] of Object.entries(SITE.q)) assert.ok(!/[\u2014]/.test(v), k)
  })
})
