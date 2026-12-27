// Reader integrity across the hub, catalogue, article archive, feeds and desks.
// Run with npm test. All requests are simulated and all dates are explicit.
import { afterEach, describe, test } from 'node:test'
import assert from 'node:assert/strict'
import raw from '../content/edition-snapshot.json'
import { parseSnapshot, readHub } from '../lib/hub'
import { archiveDates, datedEdition, latestEdition, today, issueDays } from '../lib/published'
import { deskEdition } from '../lib/desk-edition'
import { archiveStories, editionView, storyHeading } from '../lib/edition'
import { dateOf } from '../components/edition/Story'
import { editionEnds } from '../lib/publication-data'
import { readArchive, readRss, select, withPosts } from '../lib/rss'
import { newsXml, editionRss } from '../lib/edition-feed'
import { GET as feed } from '../app/edition/feed.xml/route'
import { GET as news } from '../app/news-sitemap.xml/route'

const original = globalThis.fetch
afterEach(() => { globalThis.fetch = original })
const day = raw.edition_date
const broken = (status = 503) => new Response('', { status })
const issue = (d = day) => ({
  ...raw, edition_date: d, generated_at: d + 'T06:00:00Z',
  items: raw.items.map(i => ({ ...i, date: '2026-11-22' })),
})
const post = (d: string, title = 'Article', slug = 'piece') => ({
  canonical_url: 'https://home.makeyourmindup.ai/p/' + slug,
  post_date: d, title, subtitle: title + ' summary',
})
const earlier = post('2026-11-12T20:12:11Z')
const corrected = post('2026-11-13T17:01:00Z', 'Revised', 'piece/?from=ref')
const onDay = (stamp: string) => today(new Date(stamp))

describe('the publication clock and source boundary', () => {
  test('London owns the issue date through both clock changes, independent of local time', () => {
    for (const [stamp, expected] of [
      ['2026-12-22T23:59:59Z', '2026-12-22'], ['2026-07-10T22:59:59Z', '2026-07-10'],
      ['2026-07-10T23:00:00Z', '2026-07-11'], ['2026-03-29T23:00:00Z', '2026-03-30'],
      ['2026-10-24T23:00:00Z', '2026-10-25'], ['2026-10-25T23:00:00Z', '2026-10-25'],
    ]) assert.equal(onDay(stamp), expected, stamp)
  })

  test('the count for each desk must describe the actual issue', () => {
    assert.throws(() => parseSnapshot({ ...raw, subsectors: raw.subsectors.map(r => ({ ...r, story_count: 0 })) }))
    const items = raw.items.filter(s => s.subsector !== 'music')
    const quiet = parseSnapshot({ ...raw, items, subsectors: raw.subsectors.map(r => r.key === 'music' ? { ...r, story_count: 0 } : r) })
    assert.equal(quiet.items.some(s => s.subsector === 'music'), false)
  })

  test('invalid generation times, future sources and credentialled links do not make an issue', () => {
    assert.throws(() => parseSnapshot({ ...raw, generated_at: '2026-02-30T12:00:00Z' }))
    for (const change of [{ date: '2026-11-27' }, { url: 'https://person@publisher.invalid/article' }]) {
      assert.throws(() => parseSnapshot({ ...raw, items: raw.items.map((n,i) => i === 0 ? { ...n, ...change } : n) }))
    }
  })

  test('a temporary failure gets one retry, a missing day gets none', async () => {
    let reads = 0
    globalThis.fetch = async () => ++reads === 1 ? broken() : Response.json(raw)
    assert.equal((await readHub()).edition_date, day)
    assert.equal(reads, 2)
    globalThis.fetch = async () => { reads++; return broken(404) }
    assert.equal(await datedEdition('2025-01-01'), null)
    assert.equal(reads, 3)
    globalThis.fetch = async () => { reads++; return broken() }
    await assert.rejects(readHub())
    assert.equal(reads, 5)
  })

  test('an answer that starts and then stalls gets the same one retry, and a garbled one gets none', async () => {
    const stalled = () => new Response(new ReadableStream({ start(c) { c.enqueue(new TextEncoder().encode('{')); c.error(new DOMException('The operation was aborted due to timeout', 'TimeoutError')) } }))
    let reads = 0
    globalThis.fetch = async () => ++reads === 1 ? stalled() : Response.json(raw)
    assert.equal((await readHub()).edition_date, day)
    assert.equal(reads, 2)
    globalThis.fetch = async () => { reads++; return stalled() }
    await assert.rejects(readHub(), /Hub connection failed/)
    assert.equal(reads, 4)
    globalThis.fetch = async () => { reads++; return new Response('<html>') }
    await assert.rejects(readHub(), SyntaxError)
    assert.equal(reads, 5)
  })

  test('a failed current endpoint can recover only a matching published issue', async () => {
    globalThis.fetch = async url => {
      const q = new URL(String(url)).searchParams
      return q.has('archive') ? Response.json({ok:true,dates:[day]}) :
        q.has('date') ? Response.json(raw) : broken()
    }
    assert.equal((await latestEdition())?.edition_date, day)
    assert.equal(await datedEdition('2026-11-19'), null)
  })

  test('a later price refresh cannot turn an older edition into a new one', async () => {
    globalThis.fetch = async url => String(url).includes('archive=') ? Response.json({ ok:true, dates:[day] }) :
      Response.json({ ...raw, generated_at: '2026-11-27T15:00:00Z' })
    assert.equal((await latestEdition())?.edition_date, day)
  })
})

describe('articles and corrections', () => {
  test('a null neighbour, repeats, future drafts or a malformed date cannot bury a valid article', () => {
    const rows = [null, earlier, post('2099-04-01T01:00:00Z', 'Draft','draft'), corrected,
      post('2026-11-31T05:00:00Z', 'Malformed', 'bad'), post('2026-11-12T01:00:00Z','Older','older')]
    const posts = select(readArchive(rows), new Map(), 2)
    assert.deepEqual(posts.map(p => p.title), ['Revised','Older'])
    const [piece] = withPosts([{link:earlier.canonical_url,blurb:''}], readArchive([corrected, earlier]))
    assert.equal(piece.blurb, corrected.subtitle)
  })
  test('an unsafe or malformed RSS row cannot become a reading link', () => {
    const rss = readRss('<rss><item><title>A piece</title><link>http://invalid.invalid/post</link><pubDate>2026-11-01</pubDate></item></rss>')
    assert.equal(select(rss,new Map(),3).length, 0)
  })
  test('hub fallback never borrows other days, duplicates, the weekly digest or a video entry', () => {
    const pieces = [earlier, corrected, post('2026-12-03T03:00:00Z','Later','next'),
      post('2026-11-20T06:00:00Z','Brain Food: The week','weekly'),post('2026-11-20T06:00:00Z','VIDEO: An entry','cut')]
      .map(p => ({title:p.title, article_url:p.canonical_url, published_at:p.post_date}))
    assert.deepEqual(parseSnapshot({ ...raw, pieces }).pieces.map(p => p.title), ['Revised'])
  })
  test('carried stories keep their newest wording on the desk and in news, and each day has one stable GUID', async () => {
    const next = issue()
    const previous = issue('2026-11-25')
    next.items = next.items.map(item => ({ ...item, headline: 'Revised ' + item.id }))
    globalThis.fetch = async url => {
      const q = new URL(String(url)).searchParams
      return Response.json(q.has('archive') ? { ok:true, dates:[previous.edition_date,day,day] } :
        q.get('date') === day ? next : previous)
    }
    const {stories} = await deskEdition('music')
    assert.equal(stories.length, next.items.filter(i=>i.subsector==='music').length)
    assert.ok(stories.every(s=>s.item.headline.startsWith('Revised')))
    const now = Date.parse(day+'T09:00:00Z')
    const items = [parseSnapshot(previous), parseSnapshot(next)]
    assert.equal(newsXml(items, now).match(/<news:title>/g)?.length, next.items.length)
    assert.ok(newsXml(items, now).includes('Revised'))
    assert.equal(editionRss([...items,items[1]]).match(/<guid /g)?.length, 2)
  })
})

describe('publication channels', () => {
  test('an outage cannot be cached as an empty feed, while a verified empty archive stays empty', async () => {
    globalThis.fetch = async () => broken()
    assert.equal(await archiveDates(), null)
    for (const read of [feed,news]) {
      const res = await read()
      assert.equal(res.status, 503)
      assert.match(res.headers.get('cache-control') || '', /no-store/)
    }
    globalThis.fetch = async () => Response.json({ok:true,dates:[]})
    assert.deepEqual(await archiveDates(),[])
    for (const read of [feed,news]) assert.equal((await read()).status,200)
  })
  test('a published archive with no readable issues cannot masquerade as an empty RSS file',async()=>{
    globalThis.fetch = async url => String(url).includes('archive=') ? Response.json({ok:true,dates:[day]}) : broken()
    assert.equal((await feed()).status,503)
  })
})


describe('reading and returning to an issue', () => {
  test('a short issue has a truthful heading and one copy of its only item', () => {
    const story = raw.items[0]
    const one = parseSnapshot({ ...raw, items: [story], subsectors: raw.subsectors.map(r => ({...r, story_count: Number(r.key === story.subsector)})) })
    const view = editionView(one, 'all', null, false)
    assert.equal(storyHeading(view.three.length, true), "Today's story")
    assert.equal(storyHeading(2, false), 'Two stories from this edition')
    assert.deepEqual(view.remaining, [])
    assert.deepEqual(view.rest, [])
  })
  test('a dated return follows the next listed day across a gap', () => {
    const dates = ['2026-12-22','2026-12-20','2026-12-11','2026-12-10','2026-12-09']
    assert.deepEqual(issueDays(dates,'2026-12-11'), {days:dates.slice(2), next:'2026-12-20'})
    assert.deepEqual(issueDays(null,'2026-12-22'), {days:[], next:undefined})
  })
  test('the desktop list and mobile cards cover the same news, without losing the story displaced by a piece', () => {
    const s = parseSnapshot(raw)
    const { three, remaining, rest } = editionView(s, 'all', {
      piece: { title:'A piece', link:'https://home.makeyourmindup.ai/p/piece', date:day, blurb:'The details.' }, at:1,
    }, false)
    assert.equal(three.length, 3)
    assert.ok(three[1].own)
    assert.deepEqual(rest.map(r => r.item.id), remaining.map(n => n.id))
    const ids = three.filter(r => !r.own).concat(rest).map(r => r.item.id)
    assert.deepEqual(ids.sort(),s.items.map(n=>n.id).sort())
  })
})

test('a summer midnight in London updates both the news window and the RSS date', () => {
  const s = parseSnapshot(issue('2027-07-03'))
  const early = Date.parse('2027-07-02T23:10Z')
  assert.match(newsXml([s], early), /news:publication_date>2027-07-03/)
  assert.doesNotMatch(newsXml([s], early + 48 * 3600_000), /news:publication_date>/)
  assert.match(editionRss([s]), /02 Jul 2027 23:00:00 GMT/)
})

describe('RSS on a day when the article archive is unavailable', () => {
  const xml = (stamp: string) => '<rss><item><title>The piece</title><link>https://home.makeyourmindup.ai/p/the-piece</link>' +
    '<pubDate>' + stamp + '</pubDate><description>Evidence</description></item></rss>'
  for (const [stamp, expected] of [
    ['Fri, 13 Nov 2026 09:30:00 GMT', '2026-11-13'],
    ['Fri, 13 Nov 2026 09:30:00 +0000', '2026-11-13'],
    ['Fri, 13 Nov 2026 21:15:00 -0400', '2026-11-14'],
    ['2026-11-13T23:10:00-03:00', '2026-11-14'],
  ]) test('both layouts get a calendar day for ' + stamp, () => {
    const pieces = select(readRss(xml(stamp)), new Map(), 3)
    assert.equal(pieces.length, 1)
    const view = editionView(parseSnapshot(raw), 'all', {piece:pieces[0],at:1}, false)
    assert.equal(view.three[1].item.date, expected)
    assert.doesNotThrow(() => dateOf(view.three[1].item.date))
  })
  test('an impossible day or missing time zone cannot supply a piece', () => {
    for (const stamp of ['Tue, 31 Nov 2026 09:30:00 GMT', 'Fri, 13 Nov 2026 09:30:00', 'Fri, 13 Nov 2026 09:30:00 +2599']) {
      assert.deepEqual(select(readRss(xml(stamp)), new Map(), 3), [])
    }
  })
})

test('archive links lead with the same ranked news as the edition, even if the file order changes', () => {
  const snapshot = parseSnapshot(issue())
  const items = snapshot.items.map((n, index) => ({ ...n, curation: index === 4 ? 10 : 1 }))
  const reordered = { ...snapshot, items }
  const stories = archiveStories(reordered)
  assert.equal(stories[0].id, items[4].id)
  assert.deepEqual(stories.map(n => n.id), editionView(reordered, 'all', null, false).three.map(s => s.item.id))
  assert.equal(archiveStories({ ...snapshot, items: [items[0]] }).length, 1)
})

test('edition labels end at London midnight on both 23-hour and 25-hour days', () => {
  assert.equal(editionEnds('2026-03-29'), Date.parse('2026-03-29T23:00:00Z'))
  assert.equal(editionEnds('2026-10-25'), Date.parse('2026-10-26T00:00:00Z'))
  assert.equal(editionEnds('2026-12-31'), Date.parse('2027-01-01T00:00:00Z'))
})
