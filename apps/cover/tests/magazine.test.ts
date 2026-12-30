import test from 'node:test'
import assert from 'node:assert/strict'
import { comparison, magazineIssue } from '../lib/magazine'
import type { Headlines } from '../lib/pictures'
import snapshot from '../content/edition-snapshot.json'
import { story } from '../lib/edition'
import type { Item } from '../lib/hub'

const day = '2026-12-30'
const card = story(snapshot.items[0] as Item, false)
const q = 'Who gets paid when AI makes the work?'
const counts = {
  read: 1500, days: ['2026-12-27','2026-12-28','2026-12-30'],
  names: ['YouTube', 'OpenAI','Anthropic','Apple','Other'].map((name, i) => ({
    name, key: name.toLowerCase(), rooms: {}, daily: [], headlines: [], total: 10 - i,
  })),
} satisfies Headlines
test('A short issue has no dummy pages or outside sign-up', () => {
  const issue = magazineIssue(day, [card], null, q, false)
  assert.equal(issue.open, false)
  assert.equal(issue.chart, null)
  assert.equal(issue.stories.length, 1)
  assert.equal(issue.headline.join(' '), q)
  assert.equal(issue.stories[0].headline.join(' '), card.item.headline)
  assert.match(issue.pictures.room0, /^\/hub\//)
  assert.equal(issue.stories[0].save?.id, 'story:' + day + '/' + card.item.id)
})
test('Long copy survives as readable body copy. A blank summary has another source.', () => {
  const headline = 'A long headline that should move onto an illustrated page '.repeat(3).trim()
  const dek = 'Longer than one normal paragraph. '.repeat(18).trim()
  const issue = magazineIssue(day,[{ ...card,item:{...card.item, headline,dek}}, {...card,item:{...card.item,dek:''}}],null,q,false)
  assert.equal(issue.stories[0].body, headline+' '+dek)
  assert.ok(issue.stories[0].separate)
  assert.equal(issue.stories[1].body, card.why)
})
test('A feature may be first. Its cover is never the cropped cover strip or a made-up save ID.', () => {
  const own = { link: 'https://example.org/article', date:day,label:'In depth',cover:true,image:'https://example.org/cover.png' }
  const issue = magazineIssue(day, [{...card,own}],null,q,true)
  const item=issue.stories[0]
  assert.equal(issue.pictures[item.visual],own.image)
  assert.notEqual(item.visual,item.photo)
  assert.equal(item.kind,'feature')
  assert.equal(item.save,null)
})
test('A cover on Substack\'s storage comes through the picture service that lets another site draw it.', () => {
  const stored='https://substack-post-media.s3.amazonaws.com/public/images/a_1800x1200.png'
  const own = { link: 'https://example.org/article', date:day,label:'In depth',cover:true,image:stored }
  const issue = magazineIssue(day, [{...card,own}],null,q,true)
  const url=issue.pictures[issue.stories[0].visual]
  assert.ok(url.startsWith('https://substackcdn.com/image/fetch/'))
  assert.ok(url.endsWith(encodeURIComponent(stored)))
})
test('The chart keeps its date exclusions and real logos. Stale, future and inconsistent comparisons are omitted.', () => {
  const c=comparison(counts,day)!
  assert.equal(c.rows.length,4)
  assert.equal(c.gap,'29 December')
  assert.equal(c.rows[0].file,'youtube.svg')
  assert.equal(comparison(counts,'2027-01-24'),null)
  assert.equal(comparison(counts,'2026-12-29'),null)
  assert.equal(comparison({...counts,read:1},day),null)
  assert.equal(comparison({...counts,names:counts.names.slice(0,1)},day),null)
  assert.equal(comparison({...counts,names:[counts.names[0],counts.names[0]]},day),null)
})
