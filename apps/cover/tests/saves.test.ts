import { describe, test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { Save } from '../components/saves/Save'
import { StoryList } from '../components/edition/StoryList'
import { BRAIN_START, doorOpen } from '../lib/brain-door'
import copy from '../content/saves.json'
import sample from '../content/edition-snapshot.json'
import { goTarget } from '../lib/go'
import { parseSnapshot, type Snapshot } from '../lib/hub'
import { kept } from '../lib/kept'
import type { Measured } from '../lib/numbers'
import { addSave, asNotes, carried, CARRY, carryHref, clean, dropSave, isSaved, ofGathered, ofPiece, ofShown, ofStory, readSaves, SAVE_CAP, saveRef, toCarry, type Saved } from '../lib/saves'
import { GET } from '../app/api/kept/route'

const snapshot = parseSnapshot(sample), date = snapshot.edition_date, item = snapshot.items[0]
const one = (n: number, more: Partial<Saved> = {}): Saved => ({ id: 'company:c' + n, title: 'Company ' + n, by: 'makeyourmindup', href: '/companies/c' + n, at: n, ...more })

describe('An id says what a save is and nothing else', () => {
  test('the four kinds are read, and a piece, a company and a number are kept in small letters', () => {
    assert.deepEqual(saveRef('story:2026-12-27/abc-1'), { kind: 'story', id: 'story:2026-12-27/abc-1', day: '2026-12-27', key: 'abc-1' })
    assert.equal(saveRef('piece:1F0c-aa')?.id, 'piece:1f0c-aa')
    assert.equal(saveRef('company:warner-music')?.key, 'warner-music')
    assert.equal(saveRef('number:arts-jobs')?.kind, 'number')
  })
  test('anything else is nothing', () => {
    for (const bad of ['story:2026-02-30/a', 'story:2026-12-27/', 'story:/a', 'note:my-words', 'company:../x', 'company:A B', 'number:', '', null, 5, {}, 'piece:' + 'a'.repeat(200), 'story:2026-12-27/a?x=1', 'company:a\nb']) assert.equal(saveRef(bad), null, String(bad))
  })
  test('a story is known by the edition that ran it, and the story a lane gathered cannot be saved', () => {
    assert.equal(ofStory(date, item)?.id, `story:${date}/${item.id}`)
    const s = { id: item.id, headline: 'H', source: 'S', url: 'https://example.com/a', day: '2026-12-01' }
    assert.equal(ofGathered({ ...s, href: `/edition/2026-12-05#${item.id}` })?.id, `story:2026-12-05/${item.id}`)
    assert.equal(ofGathered({ ...s, href: 'https://example.com/a' }), null)
  })
  test('our own lead is saved as the piece, and only when the catalogue gave its id', () => {
    const own = { link: 'https://home.makeyourmindup.ai/p/a', date: '2026-12-20T10:00:00Z', label: 'In depth' }
    assert.equal(ofShown(date, { own: { ...own, piece_id: 'p-1' }, item })?.id, 'piece:p-1')
    assert.equal(ofShown(date, { own, item }), null)
    assert.equal(ofShown(date, { item })?.id, `story:${date}/${item.id}`)
    assert.equal(ofPiece({ link: own.link, title: 'T', date: own.date, piece_id: 'bad id' }), null)
  })
})

describe('The list in the browser', () => {
  test('a save is kept once, newest first, and the oldest goes past the cap', () => {
    let list: Saved[] = []
    for (let n = 1; n <= SAVE_CAP + 3; n++) list = addSave(list, one(n), n)
    assert.equal(list.length, SAVE_CAP); assert.equal(list[0].id, 'company:c' + (SAVE_CAP + 3)); assert.equal(list.at(-1)!.id, 'company:c4')
    assert.equal(addSave(list, one(50), 999), list)
    assert.equal(dropSave(list, 'company:c50').length, SAVE_CAP - 1)
  })
  test('a story carried into another day is one story, saved once and taken out from either', () => {
    const told = (day: string) => ({ ...one(1), id: `story:${day}/a5` }) as Saved, list = addSave([], told('2026-12-26'), 1)
    assert.equal(addSave(list, told('2026-12-27'), 2), list); assert.ok(isSaved(list, 'story:2026-12-27/a5')); assert.ok(!isSaved(list, 'story:2026-12-26/a6'))
    assert.deepEqual(dropSave(list, 'story:2026-12-27/a5'), []); assert.equal(readSaves(JSON.stringify([told('2026-12-26'), told('2026-12-27')])).length, 1)
  })
  test('a day that never was is left out, so the page can always write the date', () => {
    for (const day of ['2026-99-99', '2026-02-30', '2026-13']) assert.equal(clean({ ...one(1), day })!.day, undefined, day)
    for (const day of ['2026-12-27', '2026-12']) assert.equal(clean({ ...one(1), day })!.day, day)
  })
  test('one broken entry never costs the reader the rest', () => {
    const good = one(1), raw = JSON.stringify([good, null, 7, { id: 'x' }, { ...one(2), href: 'javascript:alert(1)' }, { ...one(3), href: '//evil.example' }, { ...one(4), url: 'http://a.example' }, good, one(5)])
    assert.deepEqual(readSaves(raw).map(s => s.id), ['company:c1', 'company:c5'])
    for (const bad of [null, '', '{', '"a"', '{}']) assert.deepEqual(readSaves(bad), [])
  })
  test('nothing a reader did not save is kept with it', () => assert.deepEqual(Object.keys(clean({ ...one(1), email: 'a@example.com', note: 'mine' })!).sort(), ['at', 'by', 'href', 'id', 'title']))
  test('the notes name each source and its address', () => {
    const text = asNotes([one(1, { day: '2026-12-01' }), one(2, { url: 'https://example.com/x' })], copy.page.heading, 'https://www.makeyourmindup.ai')
    assert.match(text, /1\. Company 1\n {3}makeyourmindup, 2026-12-01\n {3}https:\/\/www\.makeyourmindup\.ai\/companies\/c1/)
    assert.match(text, /https:\/\/example\.com\/x\n$/)
  })
})

describe('From the saves to a Brain', () => {
  test('one press takes the newest that have not gone, and says so when every one has', () => {
    const list = Array.from({ length: 20 }, (_, i) => one(20 - i, i < 3 ? { took: 5 } : {}))
    const first = toCarry(list)
    assert.equal(first.ids.length, CARRY); assert.equal(first.fresh, 17); assert.equal(first.ids[0], 'company:c17')
    assert.deepEqual(toCarry(list.slice(0, 3)), { ids: ['company:c20', 'company:c19', 'company:c18'], fresh: 0 })
  })
  test('only well formed ids travel, each once, and never more than one press takes', () => {
    assert.deepEqual(carried(['company:a', 'company:a', 'my secret note', 'number:b']), ['company:a', 'number:b'])
    assert.equal(carried(Array.from({ length: 40 }, (_, i) => 'company:c' + i)).length, CARRY)
    const go = goTarget('ctrl-start', new URL(carryHref(['story:2026-12-27/a', 'company:suno']), 'https://www.makeyourmindup.ai').searchParams, true)!
    const to = new URL(go.location)
    assert.equal(to.origin + to.pathname, BRAIN_START); assert.equal(to.searchParams.get('saves'), 'story:2026-12-27/a,company:suno'); assert.equal(to.searchParams.get('from'), 'mym'); assert.equal(to.searchParams.get('src'), 'saved')
  })
  test('the way there is shut unless CTRL says that readers may come in, and to that one address', () => {
    assert.equal(goTarget('ctrl-start', new URLSearchParams('from=mym&src=saved')), null)
    assert.equal(doorOpen({ readers: { open: true, start: BRAIN_START } }), true)
    for (const shut of [null, {}, { readers: {} }, { readers: { open: 'true', start: BRAIN_START } }, { readers: { open: true, start: 'https://evil.example/start' } }, { readers: { open: false, start: BRAIN_START } }, 'open']) assert.equal(doorOpen(shut), false)
  })
})

describe('What an id stands for today', () => {
  const up = {
    days: async (): Promise<string[] | null> => [date], edition: async (d: string) => d === date ? snapshot : null, recent: async () => [snapshot],
    pieces: async () => ({ whole: true, list: [{ title: 'A piece', link: 'https://home.makeyourmindup.ai/p/a', date: '2026-12-20T10:00:00Z', blurb: 'What it says.', piece_id: 'p-1' }] }),
    companies: async () => ({ since: date, companies: [{ slug: 'suno', name: 'Suno', neighbours: [], stories: [{ id: item.id, day: item.date, href: `/edition/${date}#${item.id}`, headline: item.headline, dek: item.dek, source: item.source, url: item.url, cast: [] }] }] }) as never,
    numbers: async () => [{ slug: 'arts-jobs', question: 'How many?', producer: 'Indeed', url: 'https://example.com/n', says: 'It is {0}.', unit: 'index', days: ['2026-12-20'], lines: [{ label: 'a', values: [90], now: 90, was: null }] }] as unknown as Measured[],
  }
  test('every kind comes back with its words, its source and whole addresses', async () => {
    const got = await kept([`story:${date}/${item.id}`, 'piece:p-1', 'company:suno', 'number:arts-jobs', 'company:nobody', 'rubbish'], up)
    assert.deepEqual(got.items.map(i => i.kind), ['story', 'piece', 'company', 'number']); assert.deepEqual(got.down, [])
    for (const i of got.items) { assert.match(i.href, /^https:\/\//); assert.ok(i.says && i.title && i.by, i.id) }
    assert.equal(got.items[0].url, item.url)
    assert.equal(got.items[2].stories![0].id, `story:${date}/${item.id}`)
  })
  test('a story named by the day its source ran it is found in the edition that carried it, under the id asked for', async () => {
    const got = await kept([`story:2026-01-02/${item.id}`], up)
    assert.equal(got.items[0].id, `story:2026-01-02/${item.id}`); assert.match(got.items[0].href, new RegExp(date))
  })
  test('a source that is down is named, and the others still answer', async () => {
    const got = await kept(['company:suno', 'number:arts-jobs', `story:${date}/${item.id}`], { ...up, companies: async () => null, edition: async (): Promise<Snapshot | null> => { throw new Error('down') } })
    assert.deepEqual(got.items.map(i => i.kind), ['number']); assert.deepEqual(got.down.sort(), ['company', 'story'])
  })
  test('a list of days that never were reads no day at all', async () => {
    let days = 0, near = 0
    const got = await kept(Array.from({ length: 28 }, (_, i) => `story:2001-02-${String(i + 1).padStart(2, '0')}/nobody`), { ...up, edition: async () => { days++; return null }, recent: async () => { near++; return [snapshot] } })
    assert.deepEqual([got.items.length, got.down.length, days, near], [0, 0, 0, 1])
    assert.deepEqual((await kept([`story:${date}/${item.id}`], { ...up, days: async () => null })).down, ['story'])
  })
  test('a piece that is missing while a list of pieces is down is not said to be gone', async () => {
    const half = { ...up, pieces: async () => ({ ...(await up.pieces()), whole: false }) }
    assert.deepEqual((await kept(['piece:p-2'], half)).down, ['piece']); assert.deepEqual((await kept(['piece:p-1'], half)).down, []); assert.deepEqual((await kept(['piece:p-2'], up)).down, [])
  })
  test('nothing is read that was not asked for', async () => {
    let reads = 0; const count = async () => { reads++; return null }
    await kept(['number:arts-jobs'], { ...up, days: count, pieces: count as never, companies: count, edition: count, recent: count as never })
    assert.equal(reads, 0)
  })
  test('the public route refuses anything that is not a short list of ids', async () => {
    for (const q of ['', '?ids=', '?ids=hello', '?ids=company:a,<script>', '?ids=' + Array.from({ length: 51 }, (_, i) => 'company:c' + i).join(',')]) {
      const res = await GET(new Request('https://www.makeyourmindup.ai/api/kept' + q)); assert.equal(res.status, 400, q)
    }
  })
})

describe('What a reader sees', () => {
  test('the button is held back until the page is awake, and names what it saves', () => {
    const html = renderToStaticMarkup(createElement(Save, { it: ofStory(date, item), place: 'list' }))
    assert.match(html, /visibility:hidden/); assert.match(html, /aria-pressed="false"/); assert.ok(html.includes(copy.button.save))
    assert.equal(renderToStaticMarkup(createElement(Save, { it: null, place: 'list' })), '')
  })
  test('a story in an edition can be saved, and one on the fallback edition cannot', () => {
    const list = (dated: boolean) => renderToStaticMarkup(createElement(StoryList, { stories: [{ date, item }], dated }))
    assert.match(list(true), /class="sv"/); assert.doesNotMatch(list(false), /class="sv"/)
  })
  test('Save never stands on the first screen while the link test needs that screen still', () => {
    for (const f of ['Opener.tsx', 'opener.css']) assert.doesNotMatch(readFileSync(new URL('../components/edition/' + f, import.meta.url), 'utf8'), /saves\/|\bsv\b/)
  })
  test('the words name no person and use no dash', () => assert.doesNotMatch(JSON.stringify(copy), /—|–|Krish|Mindmake/))
})
