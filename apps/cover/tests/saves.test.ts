// Saves (lib/saves.ts, app/api/save/route.ts, Build 4 of the plan approved on 8 Dec 2026): the save-id grammar, one
// save per id, the cap of 50, a Brain Food link to a story from five days earlier still landing, the notes, and copy
// that names no product. Run: npm test.
import { afterEach, describe, test } from 'node:test'
import assert from 'node:assert/strict'
import raw from '../content/edition-snapshot.json'
import site from '../content/site.json'
import { parseSnapshot, type Snapshot } from '../lib/hub'
import { readCatalogue, select } from '../lib/rss'
import {
  SAVE_CAP,
  addSave,
  cardEntry,
  isSaved,
  noteDate,
  notesText,
  parseSaveId,
  pieceEntry,
  pieceId,
  readSaves,
  removeSave,
  resolveSave,
  saveSignupUrl,
  storyEntry,
  storyId,
  weekEntry,
  type Saveable,
} from '../lib/saves'
import { GET } from '../app/api/save/route'

const base = parseSnapshot(raw)
const day = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString().slice(0, 10)
const edition = (date: string, items = base.items): Snapshot => ({ ...base, edition_date: date, items })
const story = (n = 0): Saveable => storyEntry('2026-12-01', { ...base.items[n], id: 'story-' + n })!

describe('the save-id grammar', () => {
  test('a piece is piece:<catalogue id> and a story is story:<YYYY-MM-DD>/<item id>', () => {
    assert.equal(pieceId('meta-staff-were-ranked-by-ai-use'), 'piece:meta-staff-were-ranked-by-ai-use')
    assert.equal(storyId('2026-12-03', 'tidal'), 'story:2026-12-03/tidal')
    assert.deepEqual(parseSaveId('piece:meta-staff-were-ranked-by-ai-use'), { kind: 'piece', piece: 'meta-staff-were-ranked-by-ai-use' })
    assert.deepEqual(parseSaveId('story:2026-12-03/tidal'), { kind: 'story', date: '2026-12-03', item: 'tidal' })
  })

  test('anything else is nothing: no other kind, no impossible date, no path, no address, no script', () => {
    for (const bad of [null, 42, '', 'tidal', 'idea:x', 'call:x', 'piece:', 'piece:-x', 'piece:a b', 'story:2026-13-01/x', 'story:2026-02-30/x',
      'story:2026-12-03/', 'story:2026-12-03/a/b', 'story:2026-12/x', 'story:2026-12-03/<script>', 'piece:' + 'a'.repeat(81),
      'story:2026-12-03/https://evil.example', 'piece:x?save=y']) {
      assert.equal(parseSaveId(bad), null, String(bad))
    }
    assert.equal(storyId('2026-12-3', 'tidal'), null)
    assert.equal(pieceId('../etc'), null)
  })
})

describe('the list on this device', () => {
  test('one save per id, newest first, and Remove takes it out', () => {
    let list = addSave([], story(0), 1)
    list = addSave(list, story(1), 2)
    list = addSave(list, story(0), 3)
    assert.deepEqual(list.map((e) => e.id), ['story:2026-12-01/story-1', 'story:2026-12-01/story-0'])
    assert.equal(list[1].at, 1, 'a second save of the same id changes nothing')
    assert.ok(isSaved(list, 'story:2026-12-01/story-0'))
    assert.deepEqual(removeSave(list, 'story:2026-12-01/story-0').map((e) => e.id), ['story:2026-12-01/story-1'])
  })

  test(`it keeps at most ${SAVE_CAP}, dropping the oldest`, () => {
    let list = addSave([], { ...story(0), id: 'story:2026-12-01/first' }, 1)
    for (let i = 0; i < SAVE_CAP + 5; i++) list = addSave(list, { ...story(0), id: `story:2026-12-01/s${i}` }, i + 2)
    assert.equal(list.length, SAVE_CAP)
    assert.equal(list[0].id, `story:2026-12-01/s${SAVE_CAP + 4}`)
    assert.ok(!isSaved(list, 'story:2026-12-01/first'))
    assert.ok(!isSaved(list, 'story:2026-12-01/s4'))
    assert.ok(isSaved(list, 'story:2026-12-01/s5'))
  })

  test('what the storage holds is read leniently: a broken entry goes, never the list, and duplicates once', () => {
    const good = addSave([], story(0), 5)[0]
    const stored = JSON.stringify([good, { ...good, id: 'nope' }, { ...good, url: 'javascript:alert(1)' }, { ...good, href: '//evil.example' }, good, 'x', null])
    assert.deepEqual(readSaves(stored), [good])
    assert.deepEqual(readSaves('not json'), [])
    assert.deepEqual(readSaves('{"a":1}'), [])
    assert.deepEqual(readSaves(null), [])
    const many = JSON.stringify(Array.from({ length: 80 }, (_, i) => ({ ...good, id: `story:2026-12-01/x${i}` })))
    assert.equal(readSaves(many).length, SAVE_CAP)
  })
})

describe('what a card saves', () => {
  test('a news story by its edition, linking to its place in that edition', () => {
    const e = storyEntry('2026-12-03', base.items[0])!
    assert.equal(e.id, 'story:2026-12-03/' + base.items[0].id)
    assert.equal(e.href, '/edition/2026-12-03#' + encodeURIComponent(base.items[0].id))
    assert.equal(e.url, base.items[0].url)
    assert.equal(e.source, base.items[0].source)
  })

  test('a piece only by its catalogue id, never by its address', () => {
    const p = { link: 'https://home.makeyourmindup.ai/p/meta-staff', title: 'Meta staff were ranked by AI use', date: '2026-11-13T08:00:00Z' }
    assert.equal(pieceEntry(p), null)
    assert.deepEqual(pieceEntry({ ...p, piece_id: 'meta-staff-were-ranked-by-ai-use' }), {
      id: 'piece:meta-staff-were-ranked-by-ai-use', title: p.title, source: 'makeyourmindup', url: p.link, date: '2026-11-13', href: p.link })
    const item = { ...base.items[0], headline: p.title }
    assert.equal(cardEntry({ item, own: { link: p.link, date: p.date } }, '2026-12-03'), null)
    assert.equal(cardEntry({ item, own: { link: p.link, date: p.date, piece_id: 'meta-staff-were-ranked-by-ai-use' } }, '2026-12-03')?.id, 'piece:meta-staff-were-ranked-by-ai-use')
    assert.equal(cardEntry({ item }, '2026-12-03')?.id, 'story:2026-12-03/' + item.id)
  })

  test('a weekly card saves its story in this edition, else by the day its source ran it', () => {
    const card = { story_id: base.items[1].id, date: '2026-12-01', headline: 'h', source: 's', url: 'https://example.org/s' }
    assert.equal(weekEntry(base, card)?.id, `story:${base.edition_date}/${base.items[1].id}`)
    assert.equal(weekEntry(base, { ...card, story_id: 'gone' })?.id, 'story:2026-12-01/gone')
    assert.equal(weekEntry(base, { ...card, story_id: 'gone', date: '2026-12' }), null)
  })

  test('the catalogue id reaches a post through readCatalogue', () => {
    const catalogue = readCatalogue({ ok: true, entries: [{ article_url: 'https://home.makeyourmindup.ai/p/meta-staff/', piece_id: 'Meta-Staff', video: null, short: null }] })
    const [post] = select([{ title: 'Meta staff', link: 'https://home.makeyourmindup.ai/p/meta-staff', date: '2026-11-13', blurb: '' }], catalogue, 3)
    assert.equal(post.piece_id, 'meta-staff')
    const [none] = select([{ title: 'Meta staff', link: 'https://home.makeyourmindup.ai/p/meta-staff', date: '2026-11-13', blurb: '' }],
      readCatalogue({ ok: true, entries: [{ article_url: 'https://home.makeyourmindup.ai/p/meta-staff', piece_id: 'no spaces allowed', video: null, short: null }] }), 3)
    assert.equal(none.piece_id, undefined)
  })
})

describe('a Brain Food Save link finds its story', () => {
  const item = base.items[2]
  const editions = [edition(day(0), base.items.slice(0, 2)), edition(day(5), base.items)]

  test('a story from five days earlier resolves in its own edition', () => {
    const e = resolveSave(`story:${day(5)}/${item.id}`, editions, [])
    assert.equal(e?.id, `story:${day(5)}/${item.id}`)
    assert.equal(e?.href, `/edition/${day(5)}#${encodeURIComponent(item.id)}`)
  })

  test('a story named by another day is found in the newest edition that carries it', () => {
    assert.equal(resolveSave(`story:${day(3)}/${base.items[0].id}`, editions, [])?.id, `story:${day(0)}/${base.items[0].id}`)
    assert.equal(resolveSave(`story:${day(3)}/${item.id}`, editions, [])?.id, `story:${day(5)}/${item.id}`)
  })

  test('a story no recent edition holds, a piece without its id, or a bad id is nothing', () => {
    assert.equal(resolveSave(`story:${day(5)}/no-such-story`, editions, []), null)
    assert.equal(resolveSave('piece:meta', editions, [{ link: 'https://home.makeyourmindup.ai/p/meta', title: 't', date: '2026-11-13' }]), null)
    assert.equal(resolveSave('story:yesterday/x', editions, []), null)
  })

  test('a piece resolves by its catalogue id', () => {
    const pieces = [{ piece_id: 'meta', link: 'https://home.makeyourmindup.ai/p/meta', title: 'Meta', date: '2026-11-13' }]
    assert.equal(resolveSave('piece:META', editions, pieces)?.href, 'https://home.makeyourmindup.ai/p/meta')
  })
})

describe('/api/save', () => {
  const realFetch = globalThis.fetch
  afterEach(() => {
    globalThis.fetch = realFetch
  })
  const hub = (dates: Record<string, Snapshot>) => {
    globalThis.fetch = (async (url: string | URL) => {
      const u = new URL(String(url))
      if (u.searchParams.get('archive')) return Response.json({ ok: true, dates: Object.keys(dates) })
      const d = u.searchParams.get('date')
      return d && dates[d] ? Response.json({ ...dates[d], week_cards: [] }) : new Response('{}', { status: 404 })
    }) as typeof fetch
  }
  const get = (id: string) => GET(new Request('https://www.makeyourmindup.ai/api/save?id=' + encodeURIComponent(id)))

  test('answers a story from five days earlier with its public fields only', async () => {
    const item = base.items[3]
    hub({ [day(0)]: edition(day(0), base.items.slice(0, 1)), [day(5)]: edition(day(5)) })
    const res = await get(`story:${day(5)}/${item.id}`)
    assert.equal(res.status, 200)
    const body = await res.json()
    assert.deepEqual(Object.keys(body.entry).sort(), ['date', 'href', 'id', 'source', 'title', 'url'])
    assert.equal(body.entry.title, item.headline)
  })

  test('400 for an id outside the grammar, 404 for one no recent edition holds', async () => {
    hub({ [day(1)]: edition(day(1)) })
    assert.equal((await get('idea:x')).status, 400)
    assert.equal((await get(`story:${day(1)}/no-such-story`)).status, 404)
  })
})

describe('notes and copy', () => {
  test('Copy as notes is a plain numbered list with each source, date and address', () => {
    const list = addSave(addSave([], story(0), 1), { ...story(1), date: '2026-11' }, 2)
    const text = notesText(list, site.saves.notesHeading, 'https://www.makeyourmindup.ai/')
    const lines = text.split('\n')
    assert.equal(lines[0], 'Saved from makeyourmindup.ai')
    assert.equal(lines[2], '1. ' + list[0].title)
    assert.equal(lines[3], `   ${list[0].source}, November 2026`)
    assert.equal(lines[4], '   ' + list[0].url)
    assert.equal(lines[5], '   https://www.makeyourmindup.ai' + list[0].href)
    assert.ok(text.includes(`2. ${list[1].title}\n   ${list[1].source}, ${noteDate(list[1].date)}`))
    assert.equal(noteDate('2026-12-03'), '3 December 2026')
    assert.ok(!/<|>/.test(text.replace(/https?:\/\/\S+/g, '')), 'no markup')
  })

  test('the first save signs up with src=save, keeping the door the reader came in by', () => {
    const u = new URL(saveSignupUrl('https://www.makeyourmindup.ai/?from=li&src=post&save=story:2026-12-01/x#top'))
    assert.equal(u.searchParams.get('from'), 'li')
    assert.equal(u.searchParams.get('src'), 'save')
    assert.equal(u.searchParams.get('save'), null)
    assert.equal(u.hash, '')
  })

  test('the save copy names no product, no person and no buyer, and says where saves are kept', () => {
    const words = JSON.stringify(site.saves)
    assert.doesNotMatch(words, /ctrl|mind\s*\/?\s*make|krish|\bbrain\b(?! food)|ai brain|chief of staff|sprint|leader|board/i)
    assert.doesNotMatch(words, /\u2014|\u2013/)
    assert.match(site.saves.note, /this device/)
    for (const k of ['mark', 'marked', 'count', 'copy', 'undo', 'landed', 'ask', 'note', 'empty', 'missing'] as const) assert.ok(site.saves[k].trim(), k)
    const privacy = site.legal.privacy.sections.find((s) => s.heading === 'Saves')
    assert.ok(privacy && privacy.body.join(' ').includes('this device'))
  })
})
