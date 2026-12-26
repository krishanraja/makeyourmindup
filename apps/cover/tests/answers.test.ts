// Answer pieces: what may become a page, what the page says, and when it may be declared shipped. Everything here is invented.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { AnswerBody } from '../components/answers/AnswerBody'
import { declaration, notReady, robotsAllow, type Reading } from '../lib/answer-live'
import { problems, type Answer } from '../lib/answers'
import { absolute } from '../lib/discovery'
import robots from '../app/robots'

const good: Answer = {
  slug: 'who-is-paid-for-an-invented-song', question: 'Who is paid for an invented song?',
  answer: 'Nobody & "nothing" yet. This is an invented example.',
  sections: [{ heading: 'Why is that?', paragraphs: ['It was made for a test.'] }],
  source: { title: 'An invented piece', url: 'https://home.makeyourmindup.ai/p/an-invented-piece' }, approved_on: '2027-01-04',
}
const url = absolute('/answers/' + good.slug)
const body = renderToStaticMarkup(createElement(AnswerBody, { answer: good }))
const live = (over: Partial<Reading> = {}): Reading => ({
  status: 200, robotsHeader: null, robotsTxt: 'User-Agent: *\nAllow: /\nDisallow: /members\n',
  html: `<html><head><link rel="canonical" href="${url}"/><meta name="robots" content="index, follow"/></head><body><main><h1>${good.question}</h1>${body}</main></body></html>`, ...over,
})

test('a sound piece passes, and each missing part stops the build', () => {
  assert.deepEqual(problems([good]), [])
  assert.deepEqual(problems([]), [])
  const bad: [Record<string, unknown>, RegExp][] = [
    [{ slug: 'Not A Slug' }, /slug/], [{ slug: '../members' }, /slug/], [{ question: 'Not a question' }, /question/], [{ query_id: 'kit' }, /query_id/],
    [{ answer: 'word '.repeat(61).trim() }, /60 words/], [{ sections: [] }, /section/], [{ sections: [{ heading: 'Why?', paragraphs: [] }] }, /section/],
    [{ source: { title: 'Elsewhere', url: 'https://example.com/p/x' } }, /source/], [{ approved_on: undefined }, /approved_on/], [{ approved_on: '2027-02-30' }, /approved_on/],
  ]
  for (const [change, want] of bad) assert.match(problems([{ ...good, ...change }]).join('; '), want, JSON.stringify(change))
  assert.match(problems([good, { ...good, question: 'Another one?' }]).join(), /repeats the slug/)
  assert.match(problems([good, { ...good, slug: 'another' }]).join(), /repeats a question/)
  assert.deepEqual(problems({}), ['content/answers.json must be a list'])
})

test('the answer comes first and the piece it rests on is linked', () => {
  assert.ok(body.indexOf('invented example') < body.indexOf('Why is that?'))
  assert.ok(body.indexOf('Why is that?') < body.indexOf(good.source.url))
})

test('a live page is ready, and each condition of the contract can hold it', () => {
  assert.deepEqual(notReady(good, live()), [])
  const html = live().html
  const held: [Partial<Reading>, RegExp][] = [
    [{ status: 308 }, /308/], [{ status: 404 }, /404/], [{ robotsHeader: 'noindex, nofollow' }, /noindex/],
    [{ html: html.replace('index, follow', 'noindex') }, /noindex/], [{ html: html.replace(url, absolute('/')) }, /canonical/],
    [{ html: html.replace('invented example', 'different answer') }, /approved question and answer/],
    [{ robotsTxt: 'User-agent: GPTBot\nDisallow: /answers\n' }, /robots/], [{ robotsTxt: 'User-agent: *\nDisallow: /\n' }, /robots/],
  ]
  for (const [change, want] of held) assert.match(notReady(good, live(change)).join('; '), want)
})

test('this site\'s own robots rules allow an answer page', () => {
  const rules = [robots().rules].flat().flatMap(r => [r.disallow || []].flat())
  assert.ok(rules.length && robotsAllow(rules.map(r => 'Disallow: ' + r).join('\n'), '/answers/' + good.slug))
})

test('nothing is declared without the real moment it went live', () => {
  const now = new Date('2027-01-08T12:00:00Z')
  assert.deepEqual(declaration(good, '2027-01-08T10:00:00+01:00', now), { question: good.question, shipped: { url, shipped_at: '2027-01-08T09:00:00Z' } })
  const id = '0a1b2c3d-0000-4000-8000-000000000001'
  assert.deepEqual(declaration({ ...good, query_id: id }, '2027-01-08T09:00:00Z', now), { question: good.question, query_id: id, shipped: { url, shipped_at: '2027-01-08T09:00:00Z' } })
  for (const at of [undefined, '2027-01-08', 'yesterday', '2027-01-08T09:00:00', '2027-01-09T09:00:00Z', '2027-01-03T09:00:00Z']) assert.equal(declaration(good, at, now), null, String(at))
})
