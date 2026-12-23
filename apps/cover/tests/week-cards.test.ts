// What this week means for you (Krish, 3 Dec 2026): the site shows only cards it can trust, one per industry.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import raw from '../content/edition-snapshot.json'
import { parseSnapshot, weekCards } from '../lib/hub'

const good = { subsector: 'music', story_id: 'tidal', date: '2026-12-02', headline: 'Tidal moves to purge fully AI-generated tracks',
  change: 'From 9 December, Tidal will remove wholly AI-generated songs and block new uploads.',
  you: 'If you release music made entirely with AI, it stops being available on Tidal from that date.',
  source: 'Mashable', url: 'https://example.org/tidal' }

test('a card in a known industry, beginning "If you", with an https source, is kept', () => {
  assert.deepEqual(weekCards([good]), [good])
})

test('anything else is dropped, and an industry has at most one card', () => {
  assert.deepEqual(weekCards([{ ...good, you: 'Musicians lose a platform.' }]), [])
  assert.deepEqual(weekCards([{ ...good, url: 'http://example.org/tidal' }]), [])
  assert.deepEqual(weekCards([{ ...good, subsector: 'weather' }]), [])
  assert.deepEqual(weekCards([{ ...good, date: 'last week' }]), [])
  assert.equal(weekCards([good, { ...good, story_id: 'other' }]).length, 1)
  assert.deepEqual(weekCards('not a list'), [])
})

test('an edition without cards still reads, with none', () => {
  assert.deepEqual(parseSnapshot(raw).week_cards, [])
  assert.deepEqual(parseSnapshot({ ...raw, week_cards: [good] }).week_cards, [])
  assert.deepEqual(parseSnapshot({ ...raw, edition_date: good.date, generated_at: good.date + 'T06:00:00Z', week_cards: [good] }).week_cards, [good])
})
