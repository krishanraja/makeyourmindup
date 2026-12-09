// The hand-off from the Saved sheet (lib/handoff.ts, lib/go.ts, Build 7 of the plan approved on 8 Dec 2026), built dark.
// With the switch off: nothing is drawn, no word of it reaches the page, and /go/ctrl-start is a 404 that counts
// nothing. With it on: the destination is told from=mym, only well formed ids travel, 12 or fewer, and go:ctrl-start is
// counted. Run: npm test.
import { afterEach, beforeEach, describe, test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import raw from '../content/edition-snapshot.json'
import site from '../content/site.json'
import { GET } from '../app/go/[target]/route'
import { TARGETS } from '../lib/go'
import {
  HANDOFF_MAX,
  handoffCopy,
  handoffDesks,
  handoffHref,
  handoffIds,
  handoffOn,
  handoffPrivacy,
  handoffView,
  readHandoff,
} from '../lib/handoff'
import { parseSnapshot } from '../lib/hub'
import { parseSaveId, storyEntry } from '../lib/saves'
// @ts-expect-error: the kill list is plain JavaScript with no types.
import { check } from '../../../scripts/qa/kill-list.mjs'

const BROWSER = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15'
const realFetch = globalThis.fetch
let calls: unknown[] = []

const go = (query: string) =>
  GET(new Request(`https://www.makeyourmindup.ai/go/ctrl-start${query}`, { headers: { 'user-agent': BROWSER } }), { params: Promise.resolve({ target: 'ctrl-start' }) })

const ids = (n: number) => Array.from({ length: n }, (_, i) => `story:2026-12-0${(i % 9) + 1}/item-${i}`)
const list = (n: number) => ids(n).map((id) => ({ id }))

/** Words product chrome may not use until Krish amends brand-kit/README.md rule 4, and editorial never. */
const PRODUCT = /ctrl|mind\s*\/?\s*make|ai brain|krish|chief of staff|sprint/i

beforeEach(() => {
  calls = []
  delete process.env.NEXT_PUBLIC_BRAIN_HANDOFF
  process.env.MYM_COUNTER_URL = 'https://counter.invalid'
  process.env.MYM_COUNTER_KEY = 'an-invented-scoped-key'
  globalThis.fetch = (async (_url: string, init: RequestInit) => {
    calls.push(JSON.parse(String(init.body)))
    return new Response(null, { status: 204 })
  }) as typeof fetch
})
afterEach(() => {
  globalThis.fetch = realFetch
  delete process.env.NEXT_PUBLIC_BRAIN_HANDOFF
  delete process.env.MYM_COUNTER_URL
  delete process.env.MYM_COUNTER_KEY
})

describe('the switch', () => {
  test('is off unless NEXT_PUBLIC_BRAIN_HANDOFF is exactly 1', () => {
    assert.equal(handoffOn(), false)
    for (const v of [undefined, '', '0', 'true', 'on', ' 1', 'yes']) assert.equal(handoffOn(v), false, String(v))
    assert.equal(handoffOn('1'), true)
  })
  test('is a setting, not code: switching it on in Vercel takes a redeploy and nothing else', () => {
    assert.equal(TARGETS['ctrl-start'].open(), false)
    process.env.NEXT_PUBLIC_BRAIN_HANDOFF = '1'
    assert.equal(TARGETS['ctrl-start'].open(), true)
  })
})

describe('with the switch off', () => {
  test('/go/ctrl-start answers 404 and counts nothing, whatever the link carries', async () => {
    for (const q of ['', '?from=mym&src=saved', `?from=mym&src=saved&saves=${ids(3).join(',')}&desks=music`]) {
      const res = await go(q)
      assert.equal(res.status, 404, q)
      assert.equal(res.headers.get('location'), null)
    }
    assert.equal(calls.length, 0)
  })
  test('the Saved sheet draws nothing for it, however much is saved, and the privacy page says nothing more', () => {
    assert.equal(handoffView(list(5)), null)
    assert.equal(handoffView(list(5), { on: false }), null)
    assert.equal(handoffPrivacy(), null)
  })
  test('Saved.tsx holds no product word of its own and draws the hand-off only from handoffView', () => {
    const src = readFileSync(new URL('../components/edition/Saved.tsx', import.meta.url), 'utf8')
    const code = src.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '')
    assert.doesNotMatch(code, PRODUCT)
    assert.doesNotMatch(code, /\bbrain\b(?!handoff)/i)
    assert.match(code, /const keep = handoffView\(/)
    assert.match(code, /\{keep && \(/)
    // The page wording comes from the copy, never from a string in the component.
    assert.doesNotMatch(code, /Keep these/)
  })
})

describe('with the switch on', () => {
  beforeEach(() => {
    process.env.NEXT_PUBLIC_BRAIN_HANDOFF = '1'
  })

  test('the destination is /start with from=mym, src=saved and the saves, and go:ctrl-start is counted', async () => {
    const res = await go(`?from=mym&src=saved&saves=${ids(3).join(',')}&desks=music`)
    assert.equal(res.status, 302)
    assert.equal(res.headers.get('cache-control'), 'no-store')
    const to = new URL(res.headers.get('location')!)
    assert.equal(to.origin + to.pathname, 'https://ctrl.mindmake.co/start')
    assert.equal(to.searchParams.get('from'), 'mym')
    assert.equal(to.searchParams.get('src'), 'saved')
    assert.deepEqual(to.searchParams.get('saves')!.split(','), ids(3))
    assert.equal(to.searchParams.get('desks'), 'music')
    assert.equal(to.searchParams.get('utm_campaign'), 'go-ctrl-start')
    assert.deepEqual(calls, [{ p_event: 'go:ctrl-start', p_from: 'mym', p_src: 'saved' }])
  })

  test('only well formed ids travel, each once, 12 or fewer, newest first as the sheet lists them', async () => {
    const bad = ['', 'story:2026-02-30/x', 'piece:', 'note:hello', 'https://example.com/a', 'story:2026-12-01/<script>', 'piece:a b', 'piece:'.padEnd(90, 'x')]
    const given = [...bad, ...ids(15), ids(1)[0]]
    const res = await go(`?from=mym&src=saved&saves=${encodeURIComponent(given.join(','))}`)
    const sent = new URL(res.headers.get('location')!).searchParams.get('saves')!.split(',')
    assert.equal(sent.length, HANDOFF_MAX)
    assert.deepEqual(sent, ids(12))
    for (const id of sent) assert.ok(parseSaveId(id), id)
  })

  test('nothing but the ids, the desk and the tags travels: no title, address, email or note', async () => {
    const res = await go(`?from=mym&src=saved&saves=${ids(2).join(',')}&title=Hello&email=a%40b.c&url=https://x.y&note=hi`)
    const keys = [...new URL(res.headers.get('location')!).searchParams.keys()].sort()
    assert.deepEqual(keys, ['from', 'saves', 'src', 'utm_campaign', 'utm_medium', 'utm_source'])
  })

  test('a link shared from another door still tells the destination from=mym, and is counted by the door it came through', async () => {
    const res = await go(`?from=bf&src=footer&saves=${ids(1)[0]}`)
    const to = new URL(res.headers.get('location')!)
    assert.equal(to.searchParams.get('from'), 'mym')
    assert.equal(to.searchParams.get('src'), 'footer')
    assert.deepEqual(calls, [{ p_event: 'go:ctrl-start', p_from: 'bf', p_src: 'footer' }])
  })

  test('with no saves at all the reader still arrives, with nothing to admit', async () => {
    const to = new URL((await go('?from=mym&src=saved&saves=&desks=')).headers.get('location')!)
    assert.equal(to.searchParams.has('saves'), false)
    assert.equal(to.searchParams.has('desks'), false)
    assert.equal(to.searchParams.get('from'), 'mym')
  })

  test('the sheet draws one primary action, says how many go with the reader, and its link round-trips', () => {
    const v = handoffView(list(3))!
    const c = handoffCopy()
    assert.equal(v.action, c.action)
    assert.equal(v.count, 'All 3 of your saves go with you.')
    assert.equal(handoffView(list(1))!.count, 'Your one save goes with you.')
    assert.equal(handoffView(list(15))!.count, 'Your newest 12 of 15 saves go with you. The rest stay here.')
    assert.equal(handoffView([]), null)
    const href = new URL(v.href, 'https://www.makeyourmindup.ai')
    assert.equal(href.pathname, '/go/ctrl-start')
    assert.equal(href.searchParams.get('from'), 'mym')
    assert.equal(href.searchParams.get('src'), 'saved')
    assert.deepEqual(readHandoff(href.searchParams).saves, ids(3))
  })

  test('the privacy page gains one sentence about what the link carries', () => {
    assert.equal(handoffPrivacy(), site.brainHandoff.privacy)
  })
})

describe('the parts', () => {
  test('desks: a known desk travels as its slug, anything else (including all) as nothing', () => {
    assert.deepEqual(handoffDesks(['film_tv', 'music', 'music', 'all', null, 'nowhere', 'art-design']), ['film-tv', 'music', 'art-design'])
    assert.equal(new URLSearchParams(handoffHref(list(1), ['all']).split('?')[1]).get('desks'), '')
  })
  test('ids are kept in the order given, each once, and the grammar decides', () => {
    assert.deepEqual(handoffIds(['piece:ABC', 'piece:abc', 7, 'story:2026-12-03/tidal']), ['piece:abc', 'story:2026-12-03/tidal'])
  })
  test('a story save id is the edition date and the item id: the pair the edition writes to trend_observations', () => {
    // Read from the code, not the plan: the edition's item ids are short slugs ("tidal"), and trend_observations.id is
    // the row's own key, so a match on trend_observations.id would admit nothing. content-engine's hub ledger
    // (apps/control-plane/lib/hub/observe.ts, editorial.ts) writes each printed story's id into raw.item_id, on the row
    // observed on the edition's day. The destination admits story:<date>/<id> by observed_on = <date> and
    // raw->>item_id = <id>, origin hub, surfaced true.
    const snap = parseSnapshot(raw)
    const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    for (const item of snap.items) {
      assert.doesNotMatch(item.id, UUID, item.id)
      const e = storyEntry(snap.edition_date, item)
      if (!e) continue
      assert.deepEqual(parseSaveId(e.id), { kind: 'story', date: snap.edition_date, item: item.id })
      assert.deepEqual(handoffIds([e.id]), [e.id])
    }
  })
})

describe('the copy', () => {
  test('site.json names a variant that exists, and both variants say every part', () => {
    assert.ok(site.brainHandoff.variant in site.brainHandoff.variants)
    for (const c of Object.values(site.brainHandoff.variants))
      for (const k of ['action', 'countOne', 'countAll', 'countSome', 'line', 'note'] as const) assert.ok(c[k].trim(), k)
    assert.equal(handoffCopy('nowhere'), Object.values(site.brainHandoff.variants)[0])
  })
  test('the buyer variant is in force and speaks to the one buyer, who owes the board an AI position', () => {
    assert.equal(site.brainHandoff.variant, 'buyer')
    assert.match(handoffCopy().line, /board/)
  })
  test('no variant names the product, the company or a person, and each passes the kill list', () => {
    const blocks = [...Object.values(site.brainHandoff.variants).map((c) => JSON.stringify(c)), site.brainHandoff.privacy]
    for (const words of blocks) {
      assert.doesNotMatch(words, PRODUCT)
      assert.doesNotMatch(words, /\u2014|\u2013|!/)
      const vetoes = check(words, { path: 'site.json#brainHandoff' }).findings.filter((f: { level: string }) => f.level === 'veto')
      assert.deepEqual(vetoes, [], words)
    }
  })
})
