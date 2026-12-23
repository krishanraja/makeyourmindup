// Big tech moves (Ruling, Krish, 2026-12-17: big tech moves also appear on the public daily hub at makeyourmindup.ai as
// headlines linking their official source): the site reads content-engine's big_tech lane leniently and shows it only
// when it has stories.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import raw from '../content/edition-snapshot.json'
import { bigMoves, parseSnapshot, trends } from '../lib/hub'

const move = { id: 'radar-41', trend: 'big_tech', date: '2026-12-16', source: 'openai.com', url: 'https://openai.com/index/business-pricing',
  headline: 'New pricing for ChatGPT Business', dek: 'Seats now cost less for teams of more than 150.', why: "From openai.com's own page, published 2026-12-16.", coverage: 1 }
const lane = { key: 'big_tech', label: 'Big tech moves', line: 'What the biggest AI and tech companies changed, from their own announcements.', moving: null, why: null, items: [move] }

test('the lane is read with its stories, each an https page', () => {
  const read = trends([lane])
  assert.equal(bigMoves({ trends: read })?.items[0].headline, 'New pricing for ChatGPT Business')
  assert.equal(bigMoves({ trends: trends([{ ...lane, items: [{ ...move, url: 'http://openai.com/x' }] }]) }), null)
})

test('an edition with no lane, or an empty one, shows none and still reads', () => {
  assert.equal(bigMoves(parseSnapshot(raw)), null)
  assert.equal(bigMoves({ trends: trends([{ ...lane, items: [] }]) }), null)
  assert.equal(bigMoves(parseSnapshot({ ...raw, trends: [lane] })), null)
  assert.equal(bigMoves(parseSnapshot({ ...raw, trends: [{ ...lane, items: [{ ...move, date: raw.edition_date }] }] }))?.label, 'Big tech moves')
})

test('a future, partial or repeated move never surfaces as current news', () => {
  const saved = { ...move, date:raw.edition_date }
  const partial = { ...move, date:raw.edition_date.slice(0,7), id:'month-only' }
  const items = [move, partial, saved, saved]
  const s = parseSnapshot({ ...raw, trends: [{ ...lane, items }] })
  assert.deepEqual(bigMoves(s)?.items.map(m => [m.date,m.id]), [[raw.edition_date,move.id]])
})

test('official headlines stay linked without cut-off or repeated page extracts', () => {
  const rows = ['New: Tool X | Removed: Tool Y ...', move.headline, move.dek]
    .map((dek, i) => ({ ...move, id: 'move-' + i, url: move.url + '-' + i, dek }))
  const stories = bigMoves({ trends: trends([{ ...lane, items: rows }]) })!.items
  assert.deepEqual(stories.map(s => s.url), rows.map(r => r.url))
  assert.deepEqual(stories.map(s => s.dek), ['', '', move.dek])
})
