// The measured numbers: what a sentence may say, which dates and stories count, and what a broken feed may never do
// (lib/numbers.ts, lib/number-format.ts). Run: npm test.
import { describe, test } from 'node:test'
import assert from 'node:assert/strict'
import { along, nearest, roughly, scale, tick, written } from '../lib/number-format'
import { counted, DEFINITIONS, forCompany, forRoom, measured, MIN_POINTS, numberPage, numberPath, parseNumbers, says, storiesFor, yearAgo, type Series } from '../lib/numbers'
import type { Edition } from '../lib/companies'

const weeks = (n: number, from = '2025-06-09', step = 7) => Array.from({ length: n }, (_, i) => new Date(Date.parse(from) + i * step * 86_400_000).toISOString().slice(0, 10))
const series = (key: string, days: string[], value: (i: number) => number): Series => ({ key, producer: 'Example Office', url: 'https://example.com/', points: days.map((d, i) => [d, value(i)]) })
const every = (value: (i: number) => number, days = weeks(78)) => DEFINITIONS.flatMap(d => d.lines.map(l => series(l.key, days, value)))
const TODAY = '2026-12-27'
const one = (slug: string, list: Series[]) => measured(list, TODAY).find(n => n.slug === slug)

describe('the words', () => {
  test('every number has its own page, and every place in its sentence is filled by code', () => {
    const all = measured(every(i => i + 1), TODAY)
    assert.equal(all.length, DEFINITIONS.length)
    assert.equal(new Set(all.map(n => n.slug)).size, all.length)
    for (const n of all) {
      assert.ok(numberPage(numberPath(n.slug)))
      assert.deepEqual([...n.says.matchAll(/\{(\d)\}/g)].map(m => Number(m[1])), n.lines.map((_, i) => i), n.slug + ' says each figure once, in order')
      assert.doesNotMatch(says(n), /[{}]|NaN|undefined/)
      assert.ok(n.question.endsWith('?') && n.counts && n.leaves && n.terms)
      // A figure typed into a sentence would go stale and nobody would see it. 100 and the dates are fixed by the index.
      assert.doesNotMatch(n.says.replace(/\{\d\}|100|2020/g, ''), /\d/)
    }
    for (const none of ['/numbers/nothing', '/numbers/', '/number']) assert.equal(numberPage(none), false)
  })
  test('no page says why a number moved, or that AI moved it', () => {
    for (const d of DEFINITIONS) assert.doesNotMatch([d.says, d.counts, d.question].join(' '), /because|due to|thanks to|caused|will |should|proves/i, d.slug)
    for (const d of DEFINITIONS.filter(d => d.unit === 'index')) assert.match(d.leaves, /does not say why/)
  })
})

describe('the figures', () => {
  test('a year earlier is 52 weeks before the newest date, and is left out when the figures do not go back that far', () => {
    const media = one('media-jobs', every(i => i))!
    assert.equal(says(media), 'For every 100 media and communications jobs, such as photographers and writers, advertised on Indeed in February 2020, there are now 77 in the UK and 77 in the US.')
    assert.equal(yearAgo(media), 'A year earlier it was 25 and 25.')
    assert.equal(yearAgo(one('new-ai-companies', every(() => 40))!), 'A year earlier it was the same.')
    assert.equal(yearAgo(one('media-jobs', every(i => i, weeks(40)))!), null)
  })
  test('a figure from before the question was reworded says so, until every figure answers the new wording', () => {
    const used = (from: string) => yearAgo(measured(every(i => i / 2, weeks(60, from)), '2028-12-31').find(n => n.slug === 'businesses-using-ai')!)
    assert.equal(used('2025-11-03'), 'A year earlier, before the question was reworded, it was 3.5% and 3.5%.')
    assert.equal(used('2026-12-07'), 'A year earlier it was 3.5% and 3.5%.')
  })
  test('a count that jumps about is an average of four weeks, said to two figures', () => {
    const papers = one('ai-research-papers', every(i => i > 73 ? [1400, 1600, 1500, 1544][i - 74] : 1000))!
    assert.equal(says(papers), "About 1,500 research papers are posted to arXiv's artificial intelligence section each week.")
    assert.equal(yearAgo(papers), 'A year earlier it was about 1,000.')
    assert.equal(roughly(66_943_210), 67_000_000)
    assert.equal(roughly(0), 0)
  })
  test('two lines are cut to the dates they share, and a date to come is never shown', () => {
    const days = weeks(90), list = every(i => i, days).map(s => s.key === 'indeed.ai_share.us' ? { ...s, points: s.points.filter((_, i) => i !== 70 && i < 78) } : s)
    const n = one('ai-in-job-adverts', list)!
    assert.equal(n.days.length, 77)
    assert.ok(!n.days.includes(days[70]))
    assert.ok(n.lines.every(l => l.values.length === n.days.length))
    assert.ok(measured(list, TODAY).every(m => m.days.every(d => d <= TODAY)))
  })
  test('a number with a line missing, or too short to read, has no page', () => {
    assert.equal(one('ai-in-job-adverts', every(i => i).filter(s => s.key !== 'indeed.ai_share.us')), undefined)
    assert.equal(one('media-jobs', every(i => i, weeks(MIN_POINTS - 1))), undefined)
    assert.ok(one('media-jobs', every(i => i, weeks(MIN_POINTS))))
  })
  test('they are written as a reader would say them', () => {
    assert.deepEqual([written(24.74, 'percent'), written(8, 'percent'), written(48.67, 'index'), written(1503, 'count'), written(66_943_210, 'count')], ['24.7%', '8.0%', '49', '1,503', '66.9 million'])
    assert.deepEqual([tick(2.5, 'percent'), tick(75, 'index'), tick(25e6, 'count'), tick(1500, 'count')], ['2.5%', '75', '25m', '1,500'])
  })
})

describe('the line under a number', () => {
  const all = measured(every(i => i + 1), TODAY), line = (slug: string) => counted(all.find(n => n.slug === slug)!)
  test('it names the source and the date, and says when a figure is for a week or was counted from records', () => {
    assert.equal(line('ai-in-job-adverts'), 'Counted by Example Office, 30 November 2026.')
    assert.equal(line('ai-building-kits'), 'Counted by Example Office, week of 30 November 2026.')
    assert.equal(line('new-ai-companies'), 'Counted from Example Office, week of 30 November 2026.')
    assert.equal(line('media-jobs'), 'Counted by Example Office, 30 November 2026. It does not say why the number moved.')
  })
})

describe('the chart', () => {
  test('it starts at nought, ends just above the highest value, and has three to five lines', () => {
    for (const highest of [0.7, 4.35, 8.08, 10.69, 24.7, 29, 82.38, 94, 100, 101, 1503, 66, 83, 101_500_000]) {
      const lines = scale(highest), top = lines[lines.length - 1]
      assert.equal(lines[0], 0)
      assert.ok(top >= highest && top <= highest * 2, highest + ' ends at ' + top)
      assert.ok(lines.length >= 3 && lines.length <= 5, highest + ' has ' + lines.length + ' lines')
    }
    assert.deepEqual(scale(0), [0, 1])
  })
  test('a missed week leaves its gap, and a finger takes the nearest date', () => {
    const at = along(['2026-01-05', '2026-01-12', '2026-02-02'])
    assert.deepEqual(at, [0, 0.25, 1])
    assert.deepEqual([nearest(at, -3), nearest(at, 0.2), nearest(at, 0.7), nearest(at, 9)], [0, 1, 2, 2])
  })
})

describe('the feed', () => {
  const good = { key: 'a.b', producer: 'P', url: 'https://example.com/', points: [['2026-12-01', 1], ['2026-12-08', 2]] }
  test('one broken series is left out and the others stay', () => {
    const bad = [{ ...good, producer: '' }, { ...good, url: 'http://example.com' }, { ...good, points: [] }, { ...good, points: [['2026-12-08', 1], ['2026-12-01', 2]] },
      { ...good, points: [['2026-12-01', 1], ['2026-12-01', 2]] }, { ...good, points: [['2026-13-41', 1]] }, { ...good, points: [['2026-12-01', '1']] }, { ...good, points: [['2026-12-01', -1]] }, { ...good, points: [['2026-12-01', null]] }, null]
    assert.deepEqual(parseNumbers({ ok: true, version: 1, series: [...bad, good] }).map(s => s.key), ['a.b'])
  })
  test('an answer that is not the numbers is a failure, never an empty page', () => {
    for (const raw of [null, {}, { ok: false }, { ok: true, version: 2, series: [good] }, { ok: true, version: 1, series: [] }, { ok: true, version: 1, series: 'x' }]) assert.throws(() => parseNumbers(raw))
  })
})

describe('where a number belongs', () => {
  const all = measured(every(i => i + 1), TODAY)
  test('beside its own industries and companies', () => {
    assert.deepEqual(forRoom(all, 'gaming').map(n => n.slug), ['software-jobs'])
    assert.deepEqual(forRoom(all, 'sport'), [], "Indeed's sport jobs are coaches and fitness instructors, not the business of sport")
    assert.deepEqual(forRoom(all, 'film_tv').map(n => n.slug), ['media-jobs', 'arts-jobs'])
    assert.deepEqual(forCompany(all, 'openai').map(n => n.slug), ['ai-building-kits'])
    assert.deepEqual([forRoom(null, 'music'), forCompany(all, 'suno')], [[], []])
  })
  const story = (id: string, subsector: string, headline: string, dek = 'd', date = '2026-12-10') => ({ id, date, subsector, headline, dek, why: 'jobs', question: 'jobs?', companies: [], source: 'S', url: 'https://example.com/' + id })
  const editions = (items: unknown[]) => [{ edition_date: '2026-12-12', items, trends: [] }] as unknown as Edition[]
  test('a story sits under a number only when its own headline or summary has the words', () => {
    const jobs = { stories: 'jobs' as const, rooms: ['film_tv' as const] }
    const got = storiesFor(jobs, editions([story('a', 'film_tv', 'Studio cuts 40 jobs'), story('b', 'film_tv', 'Nothing here'), story('c', 'music', 'Label is hiring'), story('d', 'film_tv', 'Crew speak', 'The workforce wants a say.', '2026-12-11'), story('e', 'film_tv', 'Steve Jobsworth speaks')]))
    assert.deepEqual(got.map(s => s.id), ['d', 'a'])
    assert.equal(got[1].href, '/edition/2026-12-12#a')
    assert.deepEqual(storiesFor({ ...jobs, rooms: [] }, editions([story('a', 'film_tv', 'Studio cuts 40 jobs'), story('c', 'music', 'Label is hiring')])).length, 2)
  })
  test('Steve Jobs is not a job', () => {
    const jobs = { stories: 'jobs' as const, rooms: [] }
    assert.deepEqual(storiesFor(jobs, editions([story('a', 'film_tv', 'Steve Jobs biopic gets an AI voice'), story('b', 'film_tv', 'Studio cuts 40 jobs'), story('c', 'music', 'Jobs go at a label')])).map(s => s.id), ['b', 'c'])
  })
  test('one story is not a list, and no number shows more than six', () => {
    const jobs = { stories: 'jobs' as const, rooms: [] }
    assert.deepEqual(storiesFor(jobs, editions([story('a', 'music', 'A job')])), [])
    assert.equal(storiesFor(jobs, editions(Array.from({ length: 9 }, (_, i) => story('s' + i, 'music', 'A job ' + i)))).length, 6)
    assert.deepEqual(storiesFor({ rooms: [] }, editions([story('a', 'music', 'A job'), story('b', 'music', 'A job')])), [])
  })
})
