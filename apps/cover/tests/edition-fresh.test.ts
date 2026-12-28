import assert from 'node:assert/strict'
import test from 'node:test'
// @ts-expect-error a plain script, with no types of its own
import { dueDay, freshEdition, parsed } from '../scripts/edition-fresh.mjs'

const edition = (day: unknown, items: unknown = [{ id: 'a1' }]) => ({ ok: true, edition_date: day, items })
const at = (time: string) => new Date(time)

test('the morning check passes on today and fails after one missed day', () => {
  const check = at('2026-12-28T09:23:00Z')
  assert.deepEqual(freshEdition(edition('2026-12-28'), check), { day: '2026-12-28', stories: 1, first: 'a1' })
  assert.throws(() => freshEdition(edition('2026-12-27'), check), /the Edition of 2026-12-28 is missing: the newest is 2026-12-27/)
})

test('before nine in London yesterday will do, and two days ago will not', () => {
  assert.equal(freshEdition(edition('2026-12-27'), at('2026-12-28T08:59:00Z')).day, '2026-12-27')
  assert.throws(() => freshEdition(edition('2026-12-27'), at('2026-12-28T09:00:00Z')), /missing/)
  assert.throws(() => freshEdition(edition('2026-12-26'), at('2026-12-28T00:10:00Z')), /missing/)
})

test('the hour is London\'s, in summer and across midnight', () => {
  assert.equal(dueDay(at('2026-07-10T07:59:00Z')), '2026-07-09')
  assert.equal(dueDay(at('2026-07-10T08:00:00Z')), '2026-07-10')
  assert.equal(dueDay(at('2026-07-10T23:30:00Z')), '2026-07-10', 'half past midnight in London does not ask for the new day yet')
})

test('weekends, Christmas Day and New Year count like any other day', () => {
  for (const [day, before] of [['2026-12-25', '2026-12-24'], ['2026-12-26', '2026-12-25'], ['2026-12-27', '2026-12-26'], ['2027-01-01', '2026-12-31']]) {
    assert.throws(() => freshEdition(edition(before), at(`${day}T09:23:00Z`)), /missing/, day)
  }
})

test('an edition that is empty, undated or from the future is a failure with a name', () => {
  const now = at('2026-12-28T09:23:00Z')
  for (const items of [[], null, 'three', [{}]]) assert.throws(() => freshEdition(edition('2026-12-28', items), now), /has no stories/)
  for (const day of [undefined, null, '', 'today', '2026-13-45', '2026-02-30', 20261228]) assert.throws(() => freshEdition(edition(day), now), /no date that can be read/)
  for (const body of [{}, [], { ok: false, error: 'no_edition' }]) assert.throws(() => freshEdition(body, now), /no date that can be read/)
  assert.throws(() => freshEdition(edition('2026-12-29'), now), /has not come yet/)
})

test('an answer that is not data says what came instead', () => {
  assert.throws(() => parsed('', 'the hub'), /the hub answered with an empty body/)
  assert.throws(() => parsed('  \n', 'the hub'), /empty body/)
  assert.throws(() => parsed('<!DOCTYPE html><title>Just a moment...</title>', 'the hub'), /a web page/)
  assert.throws(() => parsed('upstream timed out', 'the hub'), /something unreadable/)
  assert.throws(() => parsed('null', 'the hub'), /no data in it/)
  assert.deepEqual(parsed('{"ok":true}', 'the hub'), { ok: true })
})
