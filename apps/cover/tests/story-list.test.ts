import { describe, test } from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { StoryList } from '../components/edition/StoryList'
import { parseSnapshot } from '../lib/hub'
import sample from '../content/edition-snapshot.json'

const snapshot = parseSnapshot(sample)
const date = snapshot.edition_date
const item = { ...snapshot.items[0], why: 'The terms affect independent artists.', question: 'Who owns the recording?' }

function markup(anchors: boolean, dated = true, question: string | undefined = item.question) {
  const stories = [{ date, item: { ...item, question: question || undefined } }]
  return renderToStaticMarkup(createElement(StoryList, { stories, anchors, dated }))
}

describe('Reading beyond the first three stories', () => {
  test('an anchored edition includes the supplied reason, question and source before scripts run', () => {
    const html = markup(true)
    assert.ok(html.includes('id="' + item.id + '"'))
    assert.ok(html.includes(item.why))
    assert.ok(html.includes(item.question))
    assert.ok(html.includes('href="' + item.url + '"'))
    assert.ok(html.includes('dateTime="' + item.date + '"'))
  })

  test('a missing question leaves the reason without an empty prompt', () => {
    const html = markup(true, true, '')
    assert.ok(html.includes(item.why))
    assert.ok(!html.includes('A question to think about'))
  })

  test('a desk stays a compact index and links to the exact dated article', () => {
    const html = markup(false)
    assert.ok(html.includes('href="/edition/' + date + '#' + item.id + '"'))
    assert.ok(!html.includes(item.why) && !html.includes(item.question))
  })

  test('the fallback list still points straight to its source', () => {
    const html = markup(true, false)
    assert.ok(html.includes('href="' + item.url + '"'))
    assert.ok(!html.includes(item.why) && !html.includes(item.question))
  })
})
