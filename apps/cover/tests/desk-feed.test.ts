// My desks (Build 6, lib/my-desks.ts): the desk list and its migration from the old key, a desk's own feed
// (lib/edition-feed.ts deskRss, app/[desk]/feed.xml), the two counts it adds, and its seven-day test. Run: npm test.
import { afterEach, describe, test } from 'node:test'
import assert from 'node:assert/strict'
import raw from '../content/edition-snapshot.json'
import site from '../content/site.json'
import { parseSnapshot } from '../lib/hub'
import { deskRss } from '../lib/edition-feed'
import {
  DESKS_KEY,
  MAX_DESKS,
  OLD_DESK_KEY,
  askSrc,
  chosen,
  deskFeedPath,
  deskLimit,
  deskSetSrc,
  deskSetToSend,
  deskSignupSrc,
  joinLabels,
  loadDesks,
  myDesksOn,
  myDesksPrivacy,
  parseDesks,
  saveDesks,
  toggleDesk,
  typedQuestion,
} from '../lib/my-desks'
import { handoffPrivacy } from '../lib/handoff'
import { CLIENT_EVENTS, EVENTS, SRC, dayOf, desksCounts, desksTest, summarise, tallyToken } from '../lib/tally'
import { GET as feed } from '../app/[desk]/feed.xml/route'
import { POST as tally } from '../app/api/tally/route'
// @ts-expect-error: the kill list is plain JavaScript with no types.
import { check } from '../../../scripts/qa/kill-list.mjs'

const snapshot = parseSnapshot(raw)
const store = (init: Record<string, string> = {}) => {
  const m = new Map(Object.entries(init))
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), m }
}
const flag = process.env.NEXT_PUBLIC_MY_DESKS
afterEach(() => {
  if (flag === undefined) delete process.env.NEXT_PUBLIC_MY_DESKS
  else process.env.NEXT_PUBLIC_MY_DESKS = flag
})

describe('the switch', () => {
  test('off unless NEXT_PUBLIC_MY_DESKS is exactly 1; off keeps one desk and no privacy line', () => {
    for (const v of [undefined, '', '0', 'true', ' 1', 'yes']) assert.equal(myDesksOn(v), false)
    assert.equal(myDesksOn('1'), true)
    assert.equal(deskLimit(false), 1)
    assert.equal(deskLimit(true), MAX_DESKS)
    assert.equal(myDesksPrivacy(false), null)
    assert.equal(myDesksPrivacy(true), site.myDesks.privacy)
  })
  test('the default reads the environment when called, so it is off in a build without the variable', () => {
    delete process.env.NEXT_PUBLIC_MY_DESKS
    assert.equal(myDesksOn(), false)
    process.env.NEXT_PUBLIC_MY_DESKS = '1'
    assert.equal(myDesksOn(), true)
  })
})

describe('the desk list', () => {
  test('reads leniently: known desks, each once, in order, at most three; "all" and junk mean none', () => {
    assert.deepEqual(parseDesks('["music","gaming","music","nope","sport","art_design"]'), ['music', 'gaming', 'sport'])
    assert.deepEqual(parseDesks('film_tv'), ['film_tv'], 'the old key held a bare desk')
    assert.deepEqual(parseDesks('all'), [])
    assert.deepEqual(parseDesks('{"a":1}'), [])
    assert.deepEqual(parseDesks(null), [])
    assert.deepEqual(parseDesks(['music', 'sport'], 1), ['music'])
  })
  test('migrates the old mymu-desk once, and keeps writing it so a rollback finds the desk', () => {
    const s = store({ [OLD_DESK_KEY]: 'sport' })
    assert.deepEqual(loadDesks(s), ['sport'])
    saveDesks(s, ['sport', 'music'])
    assert.equal(s.m.get(DESKS_KEY), '["sport","music"]')
    assert.equal(s.m.get(OLD_DESK_KEY), 'sport')
    assert.deepEqual(loadDesks(s), ['sport', 'music'])
    saveDesks(s, [])
    assert.equal(s.m.get(OLD_DESK_KEY), 'all')
    assert.deepEqual(loadDesks(s), [], 'an empty list wins over the old key once written')
    assert.deepEqual(loadDesks(store({ [DESKS_KEY]: '["music","gaming"]' }), 1), ['music'], 'off, only the first desk is read')
  })
  test('after a rollback and a roll forward, the old build\'s newer choice wins over the stale list', () => {
    const list = '["music","gaming","sport"]'
    assert.deepEqual(loadDesks(store({ [DESKS_KEY]: list, [OLD_DESK_KEY]: 'music' })), ['music', 'gaming', 'sport'], 'keys that agree change nothing')
    assert.deepEqual(loadDesks(store({ [DESKS_KEY]: list, [OLD_DESK_KEY]: 'film_tv' })), ['film_tv', 'music', 'gaming'], 'a desk chosen on the old build leads')
    assert.deepEqual(loadDesks(store({ [DESKS_KEY]: list, [OLD_DESK_KEY]: 'sport' })), ['sport', 'music', 'gaming'], 'a desk already held moves to the front')
    assert.deepEqual(loadDesks(store({ [DESKS_KEY]: list, [OLD_DESK_KEY]: 'all' })), [], 'all industries on the old build clears the list')
    assert.deepEqual(loadDesks(store({ [DESKS_KEY]: '[]', [OLD_DESK_KEY]: 'gaming' })), ['gaming'])
    assert.deepEqual(loadDesks(store({ [DESKS_KEY]: list, [OLD_DESK_KEY]: 'film_tv' }), 1), ['film_tv'], 'off, the old build\'s desk is the desk')
    assert.deepEqual(loadDesks(store({ [DESKS_KEY]: list, [OLD_DESK_KEY]: 'nowhere' })), ['music', 'gaming', 'sport'], 'junk under the old key is ignored')
  })
  test('a press adds or removes a desk, a fourth replaces the oldest, "all" clears; off it is the old one-desk picker', () => {
    assert.deepEqual(toggleDesk([], 'music'), ['music'])
    assert.deepEqual(toggleDesk(['music'], 'gaming'), ['music', 'gaming'])
    assert.deepEqual(toggleDesk(['music', 'gaming'], 'music'), ['gaming'])
    assert.deepEqual(toggleDesk(['music', 'gaming', 'sport'], 'film_tv'), ['gaming', 'sport', 'film_tv'])
    assert.deepEqual(toggleDesk(['music', 'gaming'], 'all'), [])
    assert.deepEqual(toggleDesk(['music'], 'gaming', 1), ['gaming'])
    assert.deepEqual(toggleDesk(['music'], 'music', 1), ['music'], 'off, pressing the desk you read keeps it')
    assert.deepEqual(toggleDesk(['music'], 'all', 1), [])
    assert.deepEqual(chosen([]), ['all'])
    assert.deepEqual(chosen(['music']), ['music'])
  })
  test('labels read as a reader says them', () => {
    assert.equal(joinLabels([]), '')
    assert.equal(joinLabels(['Music']), 'Music')
    assert.equal(joinLabels(['Music', 'Gaming']), 'Music and Gaming')
    assert.equal(joinLabels(['Music', 'Gaming', 'Sport']), 'Music, Gaming and Sport')
  })
})

describe('the counts: a number and a yes or no, never a desk name or a question', () => {
  test('desk_set and ask_answered are events a page may post, and their src values pass the counter', () => {
    for (const e of ['desk_set', 'ask_answered'] as const) {
      assert.ok(EVENTS.includes(e))
      assert.ok(CLIENT_EVENTS.includes(e))
    }
    for (const src of [deskSetSrc(0), deskSetSrc(3), deskSetSrc(9), askSrc(true), askSrc(false), deskSignupSrc('film_tv')])
      assert.match(src, SRC)
    assert.equal(deskSetSrc(9), 'desks-3')
    assert.equal(deskSetSrc(-1), 'desks-0')
    assert.equal(deskSignupSrc('publishing_media'), 'desk-publishing-media')
  })
  test('Ask counts only a question the reader typed: a suggestion, pressed or sent as the box opens, is never counted', () => {
    const prompts = ['What happened with a studio?', 'Who raised money this week?']
    for (const v of [...prompts, ' what happened with a STUDIO? ', '', '   ']) assert.equal(typedQuestion(v, prompts), false, JSON.stringify(v))
    assert.equal(typedQuestion('Which labels signed an AI deal?', prompts), true)
    assert.equal(typedQuestion('What happened with a studio', prompts), true, 'an edited suggestion is the reader\'s own question')
  })
  test('desk_set is one count per visit that changed the desks, by where the reader settled', () => {
    assert.equal(deskSetToSend(null, null), null, 'no change, no count')
    assert.equal(deskSetToSend(3, null), 3, 'three presses on the way to three desks send one count, of 3')
    assert.equal(deskSetToSend(3, 3), null, 'hidden again with nothing new sends nothing')
    assert.equal(deskSetToSend(1, 3), 1)
  })
  test('/api/tally drops both quietly while My desks is off, and counts them once it is on', async () => {
    const realFetch = globalThis.fetch,
      env = { ...process.env }
    const writes: unknown[] = []
    globalThis.fetch = (async (_: string, init: RequestInit) => {
      writes.push(JSON.parse(String(init.body)))
      return new Response(null, { status: 204 })
    }) as typeof fetch
    Object.assign(process.env, { TALLY_SECRET: 'an-invented-secret-for-tests', MYM_COUNTER_URL: 'https://counter.invalid', MYM_COUNTER_KEY: 'an-invented-scoped-key' })
    const token = tallyToken('an-invented-secret-for-tests', dayOf(new Date()))
    const post = (event: string, src: string) =>
      tally(new Request('https://www.makeyourmindup.ai/api/tally', {
        method: 'POST',
        headers: { 'user-agent': 'Mozilla/5.0 (Macintosh) Safari/605.1.15' },
        body: JSON.stringify({ event, src, token }),
      }))
    try {
      delete process.env.NEXT_PUBLIC_MY_DESKS
      assert.equal((await post('desk_set', 'desks-2')).status, 204)
      assert.equal((await post('ask_answered', 'ask')).status, 204)
      assert.equal(writes.length, 0)
      process.env.NEXT_PUBLIC_MY_DESKS = '1'
      await post('desk_set', 'desks-2')
      await post('ask_answered', 'ask-none')
      assert.deepEqual(writes, [
        { p_event: 'desk_set', p_from: 'mym', p_src: 'desks-2' },
        { p_event: 'ask_answered', p_from: 'mym', p_src: 'ask-none' },
      ])
    } finally {
      globalThis.fetch = realFetch
      process.env = env
    }
  })
  test('the seven-day test: pass, kill and hold by the plan, unknown with a missing day', () => {
    const today = '2026-12-20'
    const beats = Array.from({ length: 14 }, (_, i) => ({ day: new Date(Date.parse(today) - i * 864e5).toISOString().slice(0, 10), event: 'beat', from_door: 'mym', src: 'beat', n: 1 }))
    const row = (event: string, src: string, n: number) => ({ day: today, event, from_door: 'mym', src, n })
    const pass = summarise([...beats, row('desk_set', 'desks-1', 18), row('desk_set', 'desks-2', 2), row('ask_answered', 'ask', 6),
      row('ask_answered', 'ask-none', 4), row('signup', 'desk-music', 2), row('signup', 'desk-sport', 1), row('signup', 'q', 9)], 7, today)
    assert.deepEqual(desksCounts(pass), { setters: 20, several: 2, asked: 10, answered: 6, deskSignups: 3 })
    assert.deepEqual(desksTest(pass), { ask: 'pass', chips: 'pass', all: 'pass' })
    const few = summarise([...beats, row('desk_set', 'desks-2', 5), row('ask_answered', 'ask', 4), row('signup', 'desk-music', 3)], 7, today)
    assert.deepEqual(desksTest(few), { ask: 'kill', chips: 'pass', all: 'kill' }, 'fewer than 5 questions unmounts Ask and leaves the chips')
    const none = summarise([...beats, row('ask_answered', 'ask', 9), row('signup', 'q', 3)], 7, today)
    assert.deepEqual(desksTest(none), { ask: 'pass', chips: 'kill', all: 'kill' }, 'no sign-up from a desk page returns the chips to one desk and leaves Ask')
    const between = summarise([...beats, row('desk_set', 'desks-1', 20), row('ask_answered', 'ask', 6), row('signup', 'desk-music', 3)], 7, today)
    assert.deepEqual(desksTest(between), { ask: 'pass', chips: 'hold', all: 'hold' })
    const halfAnswered = summarise([...beats, row('ask_answered', 'ask', 2), row('ask_answered', 'ask-none', 4), row('signup', 'desk-music', 1)], 7, today)
    assert.deepEqual(desksTest(halfAnswered), { ask: 'hold', chips: 'hold', all: 'hold' })
    assert.deepEqual(desksTest({ ...pass, missing: 1 }), { ask: 'unknown', chips: 'unknown', all: 'unknown' })
  })
})

describe('a desk feed', () => {
  const stories = snapshot.items.filter((n) => n.subsector === 'music').map((item) => ({ date: snapshot.edition_date, item }))
  test('one item per story on the desk, linked to its dated edition and its source, every value escaped', () => {
    const xml = deskRss('music', [...stories, { date: snapshot.edition_date, item: { ...stories[0].item, id: 'x&y', headline: 'A <b> & "C"' } }])
    assert.ok(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>'))
    assert.equal((xml.match(/<item>/g) || []).length, stories.length + 1)
    assert.match(xml, /<title>AI in music \| /)
    assert.match(xml, /<atom:link href="https:\/\/[^"]+\/music\/feed\.xml" rel="self"/)
    assert.match(xml, new RegExp('/edition/' + snapshot.edition_date + '#' + stories[0].item.id))
    assert.ok(xml.includes('A &lt;b&gt; &amp; &quot;C&quot;'))
    assert.ok(!xml.includes('<b>'))
    assert.ok(xml.includes('x%26y'), 'the story anchor is encoded')
    assert.equal(deskFeedPath('film_tv'), '/film-tv/feed.xml')
  })
  test('at most 60 items', () => {
    const many = Array.from({ length: 80 }, (_, i) => ({ date: snapshot.edition_date, item: { ...stories[0].item, id: 's' + i } }))
    assert.equal((deskRss('music', many).match(/<item>/g) || []).length, 60)
  })
  test('the route answers 404 while My desks is off, so no feed address goes out early', async () => {
    delete process.env.NEXT_PUBLIC_MY_DESKS
    const res = await feed(new Request('https://www.makeyourmindup.ai/music/feed.xml'), { params: Promise.resolve({ desk: 'music' }) })
    assert.equal(res.status, 404)
  })
})

test('the privacy page never says "the desk you chose" while the hand-off can carry up to three desks', () => {
  assert.equal(handoffPrivacy(false, true), null, 'no hand-off, no sentence')
  assert.equal(handoffPrivacy(true, false), site.brainHandoff.privacy, 'My desks off: one desk at most travels')
  assert.equal(handoffPrivacy(true, true), site.brainHandoff.privacyDesks)
  assert.ok(!/the desk you chose/.test(handoffPrivacy(true, true) || ''))
  assert.match(handoffPrivacy(true, true) || '', /the desks you chose \(up to three\)/)
  delete process.env.NEXT_PUBLIC_MY_DESKS
  assert.equal(handoffPrivacy(true), site.brainHandoff.privacy, 'the default reads the switch')
  process.env.NEXT_PUBLIC_MY_DESKS = '1'
  assert.equal(handoffPrivacy(true), site.brainHandoff.privacyDesks)
})

test('the reader copy My desks adds passes the kill list', () => {
  const strings = (v: unknown): string[] => (typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : [])
  const text = strings(site.myDesks).join('\n')
  assert.ok(!text.includes('\u2014'), 'no em dash')
  const vetoes = check(text, { path: 'content/site.json#myDesks' }).findings.filter((f: { level: string }) => f.level === 'veto')
  assert.deepEqual(vetoes, [])
})
