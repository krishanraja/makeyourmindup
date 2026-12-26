// The company pages' join (lib/companies.ts): which stories make a page, who sits beside whom, and what is left out.
// Run: npm test.
import { describe, test } from 'node:test'
import assert from 'node:assert/strict'
import { companies, companyPage, companyPath, fill, ring, rowsAround, slugOf, MAX_NEIGHBOURS } from '../lib/companies'
import { trends, type Item, type Snapshot, type Trend } from '../lib/hub'

const item = (id: string, names: string[], date = '2026-12-10', extra: Partial<Item> = {}): Item => ({
  id, subsector: 'music', date, source: 'Example', url: 'https://example.com/' + id, headline: 'Story ' + id, dek: 'Dek', why: 'Why',
  companies: names, tickers: [], coverage: 1, image: null, ...extra,
})
const edition = (day: string, items: Item[], lanes: Trend[] = []) => ({ edition_date: day, items, trends: lanes }) as unknown as Snapshot
const lane = (key: string, items: object[]): Trend => ({ key, label: key, line: '', moving: null, why: null, items: items as Trend['items'] })
const report = (id: string, quotes: string[], date = '2026-12-10') => ({ id, date, source: 'Wire', url: 'https://wire.example/' + id, headline: 'Report ' + id, dek: 'd', why: 'w', quotes })
const by = (list: Snapshot[], slug: string) => companies(list)?.companies.find(c => c.slug === slug)

describe('which companies have a page', () => {
  test('three different stories make a page and two do not', () => {
    const got = companies([edition('2026-12-12', [item('a', ['Suno', 'Tidal']), item('b', ['Suno', 'Tidal']), item('c', ['Suno'])])])!
    assert.deepEqual(got.companies.map(c => [c.name, c.stories.length]), [['Suno', 3]])
  })
  test('a story carried into a second edition is one story, in its newest printing', () => {
    const list = [edition('2026-12-12', [item('a', ['Suno'], '2026-12-10', { headline: 'Corrected' }), item('b', ['Suno'])]), edition('2026-12-11', [item('a', ['Suno']), item('b', ['Suno'])])]
    assert.equal(companies(list)!.companies.length, 0)
    const three = by([list[0], edition('2026-12-11', [item('a', ['Suno']), item('c', ['Suno'])])], 'suno')!
    assert.deepEqual(three.stories.find(s => s.item.id === 'a')?.item.headline, 'Corrected')
    assert.equal(three.stories.find(s => s.item.id === 'a')?.date, '2026-12-12')
  })
  test('one company under several names is one company, and a different spelling does not split it', () => {
    const got = by([edition('2026-12-12', [item('a', ['AWS']), item('b', ['Amazon Web Services', 'Amazon']), item('c', ['amazon'])])], 'amazon')!
    assert.deepEqual([got.name, got.stories.length], ['Amazon', 3])
    assert.equal(by([edition('2026-12-12', [item('a', ['LANDR']), item('b', ['Landr']), item('c', ['LANDR'])])], 'landr')!.stories.length, 3)
  })
  test('no editions is unknown, never an empty list', () => assert.equal(companies([]), null))
  test('it says how far back it read', () => assert.equal(companies([edition('2026-12-12', [item('a', ['X'])]), edition('2026-12-02', [item('b', ['X'])])])!.since, '2026-12-02'))
})

describe('who sits beside whom', () => {
  const list = [edition('2026-12-12', [item('a', ['Suno', 'Tidal']), item('b', ['Suno', 'Tidal', 'Deezer']), item('c', ['Suno', 'Deezer', 'Rare']), item('d', ['Tidal']), item('e', ['Deezer', 'Tidal'])])]
  test('by the stories they share, most first, and only names that have a page', () => {
    assert.deepEqual(by(list, 'suno')!.neighbours.map(n => [n.name, n.shared]), [['Deezer', 2], ['Tidal', 2]])
  })
  test('the link holds from both ends', () => {
    for (const c of companies(list)!.companies) for (const n of c.neighbours) {
      assert.equal(by(list, n.slug)!.neighbours.find(x => x.slug === c.slug)?.shared, n.shared)
    }
  })
})

describe('the publishers\' own words', () => {
  const stories = ['a', 'b', 'c'].map(id => item(id, ['Meta']))
  test('only a sentence that names the company, as a whole word', () => {
    const got = by([edition('2026-12-12', stories, [lane('money', [report('r', ['Meta must open WhatsApp.', 'Metadata is a mess.', 'The regulator acted.'])])])], 'meta')!
    assert.deepEqual(got.reports.map(r => r.quotes), [['Meta must open WhatsApp.']])
  })
  test('the site reads the quote, closes stray spaces, and drops one that stops mid-sentence', () => {
    const raw = [{ key: 'money', label: 'Money', line: '', items: [{ id: 'x', source: 'S', headline: 'H', dek: 'D', why: 'W', date: '2026-12-10', url: 'https://example.com/x',
      facts: [{ claim: 'c', quote: 'Nvidia , Microsoft and Notion are in , says Bloomberg .' }, { claim: 'c', quote: 'The directions are short and specific:' }, { claim: 'c' }, null] }] }]
    assert.deepEqual(trends(raw)[0].items[0].quotes, ['Nvidia, Microsoft and Notion are in, says Bloomberg.'])
    assert.equal('quotes' in trends([{ ...raw[0], items: [{ ...raw[0].items[0], facts: undefined }] }])[0].items[0], false)
  })
})

describe('what the company put on its own pages', () => {
  const stories = ['a', 'b', 'c'].map(id => item(id, ['OpenAI']))
  const move = (id: string, source: string, headline: string, date: string) => ({ id, date, source, url: 'https://' + source + '/' + id, headline, dek: 'Its own words.', why: 'w' })
  test('matched by address, the same change once at its newest day', () => {
    const got = by([
      edition('2026-12-22', stories, [lane('big_tech', [move('1', 'chatgpt.com', 'Plan pricing changed', '2026-12-22'), move('2', 'elsewhere.com', 'OpenAI said', '2026-12-22')])]),
      edition('2026-12-19', stories, [lane('big_tech', [move('3', 'chatgpt.com', 'Plan pricing changed', '2026-12-18')])]),
    ], 'openai')!
    assert.deepEqual(got.moves.map(m => [m.headline, m.date]), [['Plan pricing changed', '2026-12-22']])
  })
})

describe('addresses and the map', () => {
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
