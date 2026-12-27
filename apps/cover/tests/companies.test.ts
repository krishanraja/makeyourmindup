// The company pages: which stories count, who sits beside whom (lib/companies.ts), and what a failing feed may never do
// (lib/company-pages.ts). Run: npm test.
import { afterEach, describe, test } from 'node:test'
import assert from 'node:assert/strict'
import raw from '../content/edition-snapshot.json'
import { companies, companyPage, companyPath, fill, inRoom, ring, rowsAround, slugOf, trimmed, MAX_NEIGHBOURS } from '../lib/companies'
import { join, readEditions } from '../lib/company-pages'
import { parseSnapshot, type Item, type Snapshot, type Trend } from '../lib/hub'

const item = (id: string, names: string[], extra: Partial<Item> = {}): Item => ({
  id, subsector: 'music', date: '2026-12-10', source: 'Example', url: 'https://example.com/' + id, headline: 'Story ' + id, dek: names.join(', ') + ' met.', why: 'Why',
  companies: names, tickers: [], coverage: 1, image: null, ...extra,
})
const edition = (day: string, items: Item[], lanes: Trend[] = []) => ({ edition_date: day, items, trends: lanes }) as unknown as Snapshot
const lane = (key: string, headlines: string[]): Trend => ({ key, label: key, line: '', moving: null, why: null,
  items: headlines.map((headline, i) => ({ id: key + i, date: '2026-12-10', source: 'Wire', url: 'https://wire.example/' + key + i, headline, dek: 'd', why: 'w' })) })
const by = (list: Snapshot[], slug: string) => companies(list)?.companies.find(c => c.slug === slug)

describe('which stories count', () => {
  test('three that name it make a page and two do not', () => {
    const got = companies([edition('2026-12-12', [item('a', ['Suno', 'Tidal']), item('b', ['Suno', 'Tidal']), item('c', ['Suno'])])])!
    assert.deepEqual(got.companies.map(c => [c.name, c.stories.length]), [['Suno', 3]])
  })
  test('a story that lists a company and never names it does not count for that company', () => {
    const quiet = { dek: 'Nobody is named here.' }
    assert.equal(by([edition('2026-12-12', [item('a', ['Adobe']), item('b', ['Adobe']), item('c', ['Adobe'], quiet)])], 'adobe'), undefined)
    assert.equal(by([edition('2026-12-12', [item('a', ['Adobe']), item('b', ['Adobe']), item('c', ['Adobe'], { ...quiet, question: 'Who pays Adobe?' })])], 'adobe')?.stories.length, 3)
  })
  test('a name is a whole word in its own capitals', () => {
    const say = (dek: string) => by([edition('2026-12-12', [item('a', ['Meta']), item('b', ['Meta']), item('c', ['Meta'], { dek })])], 'meta')
    for (const no of ['Metadata is a mess.', 'A meta joke.', 'The Meta-verse.']) assert.equal(say(no), undefined, no)
    assert.ok(say("Meta's staff left."))
  })
  test('a story carried into a second edition is one story, in its newest printing', () => {
    const list = [edition('2026-12-12', [item('a', ['Suno'], { headline: 'Corrected' }), item('b', ['Suno'])]), edition('2026-12-11', [item('a', ['Suno']), item('b', ['Suno']), item('c', ['Suno'])])]
    const got = by(list, 'suno')!
    assert.deepEqual([got.stories.length, got.stories.find(s => s.id === 'a')?.headline, got.stories.find(s => s.id === 'a')?.href], [3, 'Corrected', '/edition/2026-12-12#a'])
  })
  test('one company under several names is one company, and a different spelling does not split it', () => {
    const got = by([edition('2026-12-12', [item('a', ['AWS']), item('b', ['Amazon Web Services', 'Amazon']), item('c', ['Amazon'])])], 'amazon')!
    assert.deepEqual([got.name, got.stories.length], ['Amazon', 3])
    assert.deepEqual(got.stories.flatMap(s => s.cast), [], 'a company is never beside itself')
  })
  test('it goes back to its oldest story, which can be older than its oldest edition', () => {
    assert.equal(companies([edition('2026-12-12', [item('a', ['X'])]), edition('2026-12-02', [item('b', ['X'], { date: '2026-12-01' })])])!.since, '2026-12-01')
    assert.equal(companies([]), null, 'no editions is unknown, never an empty list')
  })
})

describe('the lanes', () => {
  const two = [item('a', ['OpenAI', 'Unity']), item('b', ['OpenAI', 'Unity'])]
  test('a technology or behaviour headline that names a company counts, and leads to its publisher', () => {
    const got = by([edition('2026-12-12', two, [lane('technology', ['OpenAI adds video'])])], 'openai')!
    assert.equal(got.stories.find(s => s.id === 'technology0')?.href, 'https://wire.example/technology0')
  })
  test('money and big tech do not count, and nor does a name that is an ordinary word', () => {
    assert.equal(by([edition('2026-12-12', two, [lane('money', ['OpenAI shares rise']), lane('big_tech', ['OpenAI pricing'])])], 'openai'), undefined)
    assert.equal(by([edition('2026-12-12', two, [lane('behaviour', ['Unity among publishers is rare'])])], 'unity'), undefined)
  })
})

describe('who sits beside whom', () => {
  const list = [edition('2026-12-12', [item('a', ['Suno', 'Tidal']), item('b', ['Suno', 'Tidal', 'Deezer']), item('c', ['Suno', 'Deezer', 'Rare']), item('d', ['Tidal']), item('e', ['Deezer', 'Tidal'])])]
  test('by the stories on this page they are in, and only names that have a page', () => {
    const suno = by(list, 'suno')!
    assert.deepEqual(suno.neighbours.map(n => [n.name, n.shared]), [['Deezer', 2], ['Tidal', 2]])
    for (const n of suno.neighbours) assert.equal(suno.stories.filter(s => s.cast.some(c => c.slug === n.slug)).length, n.shared, 'the reader can count them')
  })
  test('every card says who else is in it, those with a page first', () => {
    assert.deepEqual(by(list, 'suno')!.stories.find(s => s.id === 'c')!.cast.map(c => [c.name, c.page]), [['Deezer', true], ['Rare', false]])
  })
  test('an industry lists a company with two stories there, most first', () => {
    const film = { subsector: 'film_tv' as const }
    const all = companies([edition('2026-12-12', [item('a', ['Suno', 'Tidal']), item('b', ['Suno', 'Tidal']), item('c', ['Suno']), item('d', ['Tidal'], film)])])
    assert.deepEqual([inRoom(all, 'music').map(c => c.name), inRoom(all, 'film_tv'), inRoom(null, 'music')], [['Suno', 'Tidal'], [], []])
  })
})

describe('a feed that fails', () => {
  const companiesOf = async () => join(await readEditions())!
  const real = globalThis.fetch
  afterEach(() => { globalThis.fetch = real })
  const days = Array.from({ length: 24 }, (_, i) => '2025-01-' + String(i + 1).padStart(2, '0'))
  const good = (day: string) => ({ ...raw, edition_date: day, items: raw.items.map((x, i) => ({ ...x, date: day, id: day + x.id, companies: ['Suno'], dek: 'Suno again.' })) })
  const feed = (bad: Record<string, () => Response>) => {
    globalThis.fetch = async input => {
      const q = new URL(String(input)).searchParams, day = q.get('date')
      return q.has('archive') ? Response.json({ ok: true, dates: days }) : bad[day!]?.() ?? Response.json(good(day!))
    }
  }
  test('one edition that does not answer stops the whole read, so no page is drawn from a part of it', async () => {
    feed({ '2025-01-09': () => new Response(null, { status: 500 }) })
    await assert.rejects(companiesOf())
    globalThis.fetch = async () => { throw new TypeError('offline') }
    await assert.rejects(companiesOf())
  })
  test('one edition that is not there, or does not parse, is left out and the rest stand', async () => {
    for (const bad of [() => new Response(null, { status: 404 }), () => Response.json({ ok: true, version: 1 })]) {
      feed({ '2025-01-09': bad })
      assert.equal((await companiesOf()).companies[0].stories.length, 23 * raw.items.length)
    }
  })
  test('a feed that has suddenly lost many editions is a fault, not news', async () => {
    const gone = () => new Response(null, { status: 404 })
    feed({ '2025-01-09': gone, '2025-01-10': gone })
    await assert.rejects(companiesOf())
  })
})

describe('what is kept of an edition', () => {
  const full = parseSnapshot(raw)
  test('it is far smaller, and gives the same pages', () => {
    const list = Array.from({ length: 4 }, (_, i) => ({ ...full, items: full.items.map(x => ({ ...x, id: i + x.id })) }))
    const small = JSON.parse(JSON.stringify(list.map(trimmed)))
    assert.ok(JSON.stringify(small).length * 2 < JSON.stringify(list).length)
    assert.ok(companies(list)!.companies.length > 0)
    assert.deepEqual(companies(small), companies(list))
  })
  test('the join is done again only when an edition has changed', () => {
    const a = join([trimmed(full)])
    assert.equal(join([trimmed(full)]), a)
    assert.notEqual(join([trimmed({ ...full, items: full.items.slice(1) })]), a)
  })
})

describe('addresses, copy and the map', () => {
  test('a slug is plain letters, and only these paths are company pages', () => {
    assert.equal(slugOf('Simon & Schuster'), 'simon-and-schuster')
    assert.equal(slugOf('Beyoncé Knowles-Carter'), 'beyonce-knowles-carter')
    for (const yes of ['/companies', companyPath('universal-music-group')]) assert.ok(companyPage(yes), yes)
    for (const no of ['/companies/', '/companies/A', '/companies/a/b', '/companies/..', '/members', '/companies/a--b']) assert.equal(companyPage(no), false, no)
  })
  test('copy is filled, and a name it does not know is left to be seen', () => assert.equal(fill('{name} and {other}', { name: 'Suno' }), 'Suno and {other}'))
  test('the ring keeps every name on the map, apart, and off the middle', () => {
    for (let n = 2; n <= MAX_NEIGHBOURS; n++) {
      const at = ring(n)
      assert.ok(at.every(p => p.x >= 10 && p.x <= 90 && p.y >= 10 && p.y <= 90), String(n))
      for (const [i, a] of [...at, { x: 50, y: 50 }].entries()) for (const b of [...at, { x: 50, y: 50 }].slice(i + 1)) assert.ok(Math.abs(a.x - b.x) > 20 || Math.abs(a.y - b.y) > 12, n + ' names keep apart')
    }
  })
  test('the phone gives every name a cell of its own and the middle a row of its own', () => {
    for (let n = 2; n <= MAX_NEIGHBOURS; n++) {
      const { middle, seats } = rowsAround(n)
      assert.equal(new Set(seats.map(s => s.row + s.side)).size, n)
      assert.ok(seats.every(s => s.row !== middle && (s.half === 'above') === (s.row < middle)))
      assert.equal(seats.filter(s => s.side === 'alone').length, n % 2)
    }
  })
})
