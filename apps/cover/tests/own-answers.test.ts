// A reader's own answers: which earlier question a story comes back to (lib/threads.ts), and what a browser keeps
// (lib/own-answers.ts). The page itself is walked in a browser by npm run check-companies. Run: npm test.
import { describe, test } from 'node:test'
import assert from 'node:assert/strict'
import { MOST, threads, wordsOf, type Asked } from '../lib/threads'
import { around, changes, comesBack, drop, keep, LONGEST, MOST_KEPT, plain, read, returning, written, type Ask, type Own } from '../lib/own-answers'

const story = (id: string, day: string, text: string, question: string, extra: Partial<Asked> = {}): Asked => ({ id, day, room: 'music', companies: [], names: [], text, question, ...extra })
/** Unrelated stories, so that a shared word is worth something. */
const crowd = ['Goalkeeper statue unveiled', 'Museum buys sculpture', 'Airline retires cabin', 'Bakery wins medal', 'Orchard floods twice', 'Lighthouse sold cheaply', 'Ferry timetable shrinks', 'Quarry reopens quietly']
  .map((t, i) => story('x' + i, '2026-12-0' + (i % 3 + 1), t, t.split(' ')[0] + ' matters to whom?', { room: 'sport' }))

describe('which earlier questions a story comes back to', () => {
  const a = story('a', '2026-12-08', 'Suno backs a rule on pure tracks', 'Who decides how much human input a song needs?', { companies: ['suno'], names: ['Suno'] })
  const b = story('b', '2026-12-16', 'YouTube stops royalties', 'How will YouTube verify how much human input a song contains?', { companies: ['youtube'], names: ['YouTube'] })
  test('one that asks nearly the same thing, and only the later about the earlier', () => {
    const got = threads([...crowd, a, b])
    assert.deepEqual([got.get('b'), got.get('a')], [['a'], undefined])
  })
  test('a shared company alone is not enough, and its name is not counted as a shared word', () => {
    const one = story('one', '2026-12-08', 'Suno hires a violinist', 'Is a violinist worth it?', { companies: ['suno'], names: ['Suno'] })
    const two = story('two', '2026-12-16', 'Suno moves offices', 'Is rent rising?', { companies: ['suno'], names: ['Suno'] })
    assert.equal(threads([...crowd, one, two]).get('two'), undefined)
  })
  test('words every story uses join nothing, and nor do stories from the same day', () => {
    const same = Array.from({ length: 6 }, (_, i) => story('s' + i, '2026-12-0' + (i + 1), 'A label disputes a payment', 'Who should be paid for the song?'))
    assert.equal(threads(same).size, 0)
    assert.equal(threads([...crowd, { ...a, day: b.day }, b]).size, 0)
  })
  test('at most ' + MOST + ', and an empty list is no trouble', () => {
    const many = Array.from({ length: 9 }, (_, i) => ({ ...a, id: 'm' + i, day: '2026-12-0' + (i + 1) }))
    assert.equal(threads([...crowd, ...crowd.map(c => ({ ...c, id: c.id + 'y' })), ...many, b]).get('b')?.length, MOST)
    assert.equal(threads([]).size, 0)
  })
  test('the ends of words do not hide a match', () => assert.deepEqual([...wordsOf('The labels licensing, a label licensed')], [...wordsOf('label licensed')]))
})

const ask = (n: number, earlier: string[] = []): Ask => ({ q: 'Question ' + n + '?', h: 'Headline ' + n, href: '/edition/2026-12-0' + n + '#s' + n, day: '2026-12-0' + n, cast: [{ slug: 'suno', name: 'Suno' }], earlier })
const first = keep([], 's1', ask(1), '  Whoever   wrote it ', 10)

describe('what the browser keeps', () => {
  test('one line, tidied, with the story beside it, and never the list of earlier questions', () => {
    assert.deepEqual(first, [{ id: 's1', q: 'Question 1?', h: 'Headline 1', href: '/edition/2026-12-01#s1', day: '2026-12-01', cast: [{ slug: 'suno', name: 'Suno' }], at: 10, text: 'Whoever wrote it' }])
    assert.deepEqual(read(JSON.stringify(first)), first, 'and reads back the same')
    assert.deepEqual([keep(first, 's2', ask(2), '   ', 11), keep([], 's1', ask(1), 'x'.repeat(999), 1)[0].text.length], [first, LONGEST])
  })
  test('a story dated only by its month can be answered', () => assert.equal(read(JSON.stringify(keep([], 's1', { ...ask(1), day: '2026-12' }, 'x', 1)))[0].day, '2026-12'))
  test('an answer that cannot be kept hands back the very same list, so the box can say so', () => {
    for (const bad of [{ day: 'soon' }, { href: 'https://evil.example' }, { q: '' }]) assert.equal(keep(first, 's2', { ...ask(2), ...bad }, 'x', 11), first)
  })
  test('the day it was written is the reader’s own', () => assert.equal(written(new Date(2027, 0, 3, 23, 59).getTime()), '2027-01-03'))
  test('answering again takes the place of the first answer', () => {
    assert.deepEqual(keep(first, 's1', ask(1), 'Nobody', 20).map(o => [o.id, o.text, o.at]), [['s1', 'Nobody', 20]])
  })
  test('a full browser drops the oldest', () => {
    let list: Own[] = []
    for (let i = 0; i <= MOST_KEPT; i++) list = keep(list, 'n' + i, ask(1), 'x', i)
    assert.deepEqual([list.length, list[0].id, list.at(-1)!.id], [MOST_KEPT, 'n' + MOST_KEPT, 'n1'])
  })
  test('broken storage is read for what can be saved, and a link can never lead off the site', () => {
    for (const bad of [null, '', '{', '"x"', 'null', '{"a":1}', '[null,3,"x",{}]']) assert.deepEqual(read(bad), [], String(bad))
    const [good] = first
    for (const href of ['https://evil.example', '//evil.example', '/\\evil.example', 'javascript:alert(1)', '/a b', '']) assert.deepEqual(read(JSON.stringify([{ ...good, href }, { ...good, id: 'ok' }])).map(o => o.id), ['ok'], href)
    for (const cast of [undefined, 'x', [null], [{ slug: '../x', name: 'X' }], [{ slug: 'x' }]]) assert.deepEqual(read(JSON.stringify([{ ...good, cast }]))[0].cast, [])
    assert.equal(read(JSON.stringify([good, good])).length, 1)
  })
})

describe('an answer that comes back', () => {
  const both = keep(first, 's3', ask(3, ['s1']), 'Whoever chose the last take', 30, { to: first[0], mind: 'changed' })
  test('under a story that comes back to its question, and under no other', () => {
    assert.equal(comesBack(first, 's3', ask(3, ['s1']))?.text, 'Whoever wrote it')
    assert.equal(comesBack(first, 's3', ask(3, ['s2'])), null)
    assert.equal(comesBack([], 's3', ask(3, ['s1'])), null)
  })
  test('it is the last thing the reader said, even when the story only knows the first', () => {
    assert.equal(comesBack(both, 's5', ask(5, ['s1']))?.text, 'Whoever chose the last take')
    assert.equal(comesBack(both, 's3', ask(3, ['s1']))?.id, 's1', 'and never the answer to this same story')
    const round = [{ ...both[0], after: 's1' }, { ...both[1], after: 's3' }]
    assert.ok(comesBack(round, 's5', ask(5, ['s1'])), 'a damaged circle still ends')
  })
  test('nothing said about a later story comes back under an earlier one', () => {
    assert.equal(comesBack(both, 's2', ask(2, ['s1']))?.text, 'Whoever wrote it')
  })
  test('one answer comes back once on a page, under the newest story that asks it', () => {
    const page = { s2: ask(2, ['s1']), s5: ask(5, ['s1']), s4: ask(4, ['s1']), s6: ask(6) }
    assert.deepEqual(Object.keys(returning(first, page)), ['s5'])
    assert.deepEqual(Object.keys(returning(keep(first, 's5', page.s5, 'x', 40, { to: first[0], mind: 'changed' }), page)), ['s4'], 'and never under a story already answered')
    assert.deepEqual(returning([], page), {})
  })
  test('a changed mind is counted, and new words on “still true” are a changed mind', () => {
    const same = keep(first, 's3', ask(3), 'Whoever wrote it', 30, { to: first[0], mind: 'same' })
    assert.deepEqual([changes(first), changes(both), changes(same)], [0, 1, 0])
    assert.equal(changes(keep(same, 's3', ask(3), 'Whoever wrote it', 31)), 0)
    assert.equal(changes(keep(same, 's3', ask(3), 'Nobody', 31)), 1)
  })
  test('removing one leaves the rest, and the map counts what is left', () => {
    assert.deepEqual(around(both), [{ slug: 'suno', name: 'Suno', shared: 2 }])
    assert.deepEqual([drop(both, 's1').map(o => o.id), around(drop(both, 's1'))[0].shared], [['s3'], 1])
  })
  test('it can be taken away as plain words', () => {
    assert.equal(plain(first, 'https://example.org', d => d), written(10) + '\nQuestion 1?\nWhoever wrote it\nHeadline 1\nhttps://example.org/edition/2026-12-01#s1')
  })
})
