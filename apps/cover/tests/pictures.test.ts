import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { describe, test } from 'node:test'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import logos from '../content/logos.json'
import { story, pictured } from '../lib/edition'
import { keys, type Item } from '../lib/hub'
import { logoFile, logoIn } from '../lib/logos'
import { bill, busiest, calendar, COPY, figureIn, headlinesFor, HEADLINES_PATH, JOBS, mostMoved, moved, namedIn, parseHeadlines, parseTools, picturePage, price, sharesOf, sharesTitle, soldIn, starter, TOOL_FOR, TOOLS_PATH, inWords, uncounted, type Share } from '../lib/pictures'
import { Pic } from '../components/edition/StoryList'
import { Days } from '../components/pictures/HeadlineChart'

const days = ['2026-12-01', '2026-12-02', '2026-12-04', '2026-12-05', '2026-12-06', '2026-12-07', '2026-12-08']
const line = (day: string, room = 'music', n = 1) => ({ title: 'Headline ' + n, outlet: 'Outlet', url: 'https://example.com/' + n, day, room })
const name = (key: string, daily: number[], rooms: Record<string, number>, headlines = [line(days[0])]) => ({ key, name: key.toUpperCase(), total: daily.reduce((a, b) => a + b, 0), rooms, daily: [...daily, 0, 0, 0, 0], headlines })
const feed = () => ({ ok: true, version: 1, days, read: 40, sites: 12, names: [name('a', [1, 5, 2], { music: 6, gaming: 2 }, [line(days[2]), line(days[1], 'gaming', 2)]), name('b', [3, 3, 3], { music: 9 }), name('c', [0, 1, 1], { film_tv: 2 }), name('d', [1, 0, 0], { sport: 1 }), name('e', [2, 1, 1], { gaming: 4 })] })

describe('who the AI headlines name', () => {
  const data = parseHeadlines(feed())
  test('the most named comes first, and a name seen once is left out of a list', () => {
    assert.deepEqual(namedIn(data, 'all', 9).map(n => n.key), ['b', 'a', 'e', 'c'])
    assert.deepEqual(namedIn(data, 'gaming', 9).map(n => [n.key, n.n]), [['e', 4], ['a', 2]])
  })
  test('the busiest day holds what was said that day', () => {
    const a = data.names.find(n => n.key === 'a')!, peak = busiest(a, days)
    assert.deepEqual([peak.day, peak.n, peak.headlines.map(h => h.title)], ['2026-12-02', 5, ['Headline 2']])
  })
  test('a day nothing was found keeps its place', () => assert.deepEqual(calendar(days).slice(0, 4), ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04']))
  test('an industry page carries only its own headlines', () => {
    const only = headlinesFor(data, 5, 'gaming')
    assert.ok(only.names.every(n => n.headlines.every(h => h.room === 'gaming')))
  })
  test('a broken name is left out by itself, and a broken feed is refused', () => {
    const bad = feed(); bad.names.push({ ...name('f', [1, 1, 1], {}), daily: [1] } as never)
    assert.equal(parseHeadlines(bad).names.length, 5)
    for (const raw of [null, {}, { ...feed(), version: 2 }, { ...feed(), names: [] }]) assert.throws(() => parseHeadlines(raw))
  })
})

const plan = (month: number, market = 'US', currency = 'USD', more = {}) => ({ name: 'Pro', market, currency, month, seen: '2026-12-04', ...more })
const tool = (key: string, job: string, plans: object[]) => ({ key, name: key, job, url: 'https://example.com/pricing', plans })
describe('what AI tools cost', () => {
  const tools = parseTools({ ok: true, version: 1, tools: [tool('claude', 'write', [plan(20), plan(100)]), tool('pika', 'video', [plan(10)]), tool('recraft', 'picture', [plan(10, 'US', 'USD', { year: 120 }), plan(8.5, 'GB', 'GBP')]), tool('murf', 'sound', [plan(19)]), tool('odd', 'write', [plan(-1)])] })
  test('a price that cannot be right takes its tool off the list', () => assert.ok(!tools.some(t => t.key === 'odd')))
  test('the bill opens on one tool for each job and adds up', () => {
    assert.deepEqual(starter(tools), ['claude', 'recraft', 'pika', 'murf'])
    const open = soldIn(tools, 'US').filter(t => starter(tools).includes(t.key)).map(t => t.plans[0])
    assert.deepEqual(bill(open), [{ currency: 'USD', month: 59, year: 708 }])
  })
  test('two currencies are two sums, never one made-up rate', () => assert.equal(bill([plan(20), plan(8.5, 'GB', 'GBP')] as never).length, 2))
  test('a price reads as a price tag', () => assert.deepEqual([price(20, 'USD'), price(8.5, 'GBP'), price(1188, 'USD')], ['$20', '£8.50', '$1,188']))
  test('every industry has a job to put first', () => assert.ok(keys.every(k => JOBS.includes(TOOL_FOR[k]))))
})

describe('a day nothing was counted on', () => {
  test('is said in words, and is never a nought', () => {
    assert.equal(uncounted(['2026-12-04', '2026-12-05']), ''); assert.equal(uncounted(['2026-12-10', '2026-12-15']), '11 to 14 December')
    assert.equal(uncounted(['2026-12-01', '2026-12-03', '2026-12-04', '2026-12-30', '2027-01-02']), '2 December, 5 to 29 December and 31 December to 1 January')
    const html = renderToStaticMarkup(React.createElement(Days, { days: ['2026-12-10', '2026-12-13'], daily: [2, 0], words: { daily: '', busiest: 'Busiest', gap: 'Nothing on {days}.', none: 'not counted' } }))
    assert.equal(html.match(/class="none"/g)?.length, 2); assert.match(html, /Nothing on 11 to 12 December\./)
  })
  test('an industry keeps its capitals inside a sentence', () => assert.equal(inWords('Film & TV'), 'film & TV'))
})

describe('how shares moved', () => {
  const spark = Array.from({ length: 12 }, (_, i) => 100 + i), dates = spark.map((_, i) => '2026-12-' + String(i + 1).padStart(2, '0'))
  const stock = (more = {}) => ({ name: 'x', subsector: 'music', price: 1, currency: 'USD', day_pct: 1, month_pct: 11, spark, spark_dates: dates, ...more })
  const item = { id: 's1', date: '2026-12-05', headline: 'Spotify did a thing', tickers: ['SPOT'] }
  const got = sharesOf({ as_of: '2026-12-12', index: {}, stocks: { SPOT: stock(), WMG: stock({ month_pct: -4 }), DIS: stock({ missing: true }), ADBE: stock({ spark_dates: undefined }) } } as never, [{ edition_date: '2026-12-06', items: [item], trends: [] }, { edition_date: '2026-12-05', items: [item], trends: [] }] as never)!
  test('a price with no dates, or one that is missing, is never drawn', () => assert.deepEqual(got.shares.map(s => s.key), ['spotify', 'warner-music']))
  test('a story carried into another edition is pinned once, on its own day', () => assert.deepEqual(got.shares[0].pins, [{ day: '2026-12-05', headline: item.headline, href: '/edition/2026-12-06#s1' }]))
  test('the heading counts both ways', () => {
    const of = (...m: number[]) => m.map(month => ({ month }) as Share)
    assert.match(sharesTitle(of(1, 2, -1)), /rose at 2 of 3/); assert.match(sharesTitle(of(1, -2, -1)), /fell at 2 of 3/); assert.match(sharesTitle(of(1, 3, -1, -2, 0)), /rose at 2 .* fell at 2$/)
  })
  test('it opens on the biggest move that our stories name', () => assert.equal(mostMoved(got.shares).key, 'spotify'))
  test('a move says its direction', () => assert.deepEqual([moved(4.21), moved(-10.9), moved(0)], ['+4.2%', '−11%', '0.0%']))
})

describe('the figure a sentence turns on', () => {
  for (const [said, figure] of [['signed a $17,400 contract', '$17,400'], ['its target of 75,000 paid subscribers', '75,000'], ['raised £3.2 million in May', '£3.2\u00a0million'], ['costs fell 40% this year', '40%'],
    ['raising 3 million to 5 million RMB', null], ['Bruno Mars’ 24K Magic', null], ['founded in 2024', null], ['a fund of A$50 million', null], ['5-10% of plays', null], ['5% – 10% of plays', null], ['it paid US$5 million', 'US$5\u00a0million'], ['GPT-6.3 Astra', null]] as const) test(said, () => assert.equal(figureIn(said), figure))
})

describe('logos', () => {
  test('every logo said to be too dark for the dark page is one the site holds', () => { for (const k of logos.ink) assert.ok(logoFile(k)?.ink, k); assert.ok(!logoFile('youtube')?.ink) })
  test('every logo on the list is a file, and every file is on the list', () => {
    const files = Object.values(logos.logos).map(l => l.file)
    for (const f of files) assert.ok(existsSync('public/logos/' + f), f)
    assert.deepEqual(readdirSync('public/logos').sort(), files.sort())
  })
  test('no logo can run a script or fetch anything', () => {
    for (const { file } of Object.values(logos.logos)) if (file.endsWith('.svg')) assert.doesNotMatch(readFileSync('public/logos/' + file, 'utf8'), /<script|\son\w+=|<foreignObject|href=["']https?:/i, file)
  })
  test('a sentence finds the first company in it, whole and with its capital', () => {
    assert.equal(logoIn('The deal lets OpenAI use Spotify')?.key, 'openai')
    assert.equal(logoIn('a steam engine, an apple and some meta data'), null)
    assert.equal(logoIn('Metaverse'), null)
    assert.ok(logoFile('universal-music-group'))
  })
})

describe('a story by its picture', () => {
  const photo = { kind: 'company', url: 'https://example.com/x.jpg', credit: 'Photo: A, CC0', file_page: 'https://commons.wikimedia.org/x' }
  const item = (more: object) => ({ id: 'a', subsector: 'music', headline: 'A story', dek: '', companies: [], image: null, ...more }) as unknown as Item
  test('the same photograph never stands twice, and the logo takes its place', () => {
    const used = new Set<string>(), a = item({ image: photo, companies: ['Spotify'] })
    assert.ok(pictured(a, used).photo); assert.deepEqual(pictured(a, used), { logo: { key: 'spotify', name: 'Spotify' } })
  })
  test('a credit goes with the photograph it names', () => assert.match(renderToStaticMarkup(React.createElement(Pic, pictured(item({ image: photo }), new Set()))), /Photo: A, CC0/))
  test('a story with neither has no empty frame', () => assert.equal(renderToStaticMarkup(React.createElement(Pic, pictured(item({}), new Set()))), ''))
  test('a person is shown only when the story names them', () => assert.equal(pictured(item({ image: { ...photo, kind: 'person', name: 'Someone Else' } }), new Set()).photo, undefined))
  test('the story keeps its own picture', () => assert.equal(story(item({ image: photo }), false).art?.url, photo.url))
})

test('the pictures have pages of their own, and the copy has every word it needs', () => {
  assert.ok(picturePage(HEADLINES_PATH) && picturePage(TOOLS_PATH) && !picturePage('/numbers'))
  assert.doesNotMatch(JSON.stringify(COPY), /—|–|AI Brain|Mindmake|CTRL|Krish/)
})
