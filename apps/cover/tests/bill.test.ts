// The headline setter (lib/bill.ts): every daily headline is broken into lines that each run the full measure. It must
// never lose or reorder a word, never set a line wider than its measure, and give the approved breaks for the page's
// own question at both widths.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import React, { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { BillTitle } from '../components/Bill'
import { htmlToMarkdown } from '../lib/markdown'
import widths from '../lib/anton-widths.json'
import { BILL, billGap, billLines, CAP, lineWidth } from '../lib/bill'

globalThis.React = React // tsx compiles the component's markup to React.createElement
const QUESTION = 'Who gets paid when AI makes the work?'
// The longest headline the site accepts, as the reader check writes it (scripts/check-reader.mjs, filler).
const WORDS = 'the soundtrack licensing department at an independent broadcaster renegotiates international redistribution '
const LONGEST = WORDS.repeat(3).slice(0, 109).trimEnd() + 'n'
const HEADLINES = [
  QUESTION,
  'Booking a hotel by text now means reading a chat window like a contract',
  'A Reiki master wrote a UK number two, and it’s both AI and human',
  'Game developers quietly use AI, says Gears of War creator',
  'Tidal purges AI tracks',
  'Élysée’s £4.5bn “sovereign” AI fund, explained: who pays?',
  LONGEST,
]
const texts = (headline: string, set = BILL.story) => billLines(headline, set).map(l => l.text)

test('every word survives, in order, with nothing added', () => {
  for (const set of Object.values(BILL)) for (const h of HEADLINES) assert.equal(texts(h, set).join(' '), h)
})

test('no line is wider than its measure, and no capital taller than its limit', () => {
  for (const set of Object.values(BILL)) for (const h of HEADLINES) for (const line of billLines(h, set)) {
    // The page sizes a line at min(measure / width, limit); its ink is then at most the measure.
    const size = Math.min(set.width / line.w, set.maxCap / CAP)
    assert.ok(size * line.w <= set.width + 1e-6, h + ': "' + line.text + '" overruns')
    assert.ok(size * CAP <= set.maxCap + 1e-6)
    assert.ok(line.w > 0 && line.l >= 0 && line.l < 0.2)
  }
})

test('the page’s question breaks as approved: two lines on a desk, four on a phone', () => {
  assert.deepEqual(texts(QUESTION, BILL.opening), ['Who gets paid when', 'AI makes the work?'])
  assert.deepEqual(texts(QUESTION, BILL.openingPhone), ['Who gets', 'paid when', 'AI makes', 'the work?'])
})

test('the pictured story headlines break as pictured', () => {
  assert.deepEqual(texts(HEADLINES[1], BILL.story), ['Booking a hotel', 'by text now means', 'reading a chat window', 'like a contract'])
  assert.deepEqual(texts(HEADLINES[3], BILL.story), ['Game developers', 'quietly use AI, says', 'Gears of War creator'])
  assert.deepEqual(texts(HEADLINES[1], BILL.storyPhone), ['Booking a hotel', 'by text now means', 'reading a chat window', 'like a contract'])
})

test('the longest headline the site accepts fits its place in at most six lines', () => {
  assert.equal(LONGEST.length, 110)
  for (const set of [BILL.story, BILL.storyWide, BILL.storyPhone]) {
    const lines = billLines(LONGEST, set)
    assert.ok(lines.length <= 6)
    const height = lines.reduce((sum, l) => sum + Math.min((CAP * set.width) / l.w, set.maxCap), 0) + set.gap * (lines.length - 1)
    assert.ok(height <= set.target * 1.6, 'a long headline stays near the height its place wants: ' + Math.round(height))
    // Still readable: no line of a long headline falls under a quarter of the tallest capital allowed.
    for (const l of lines) assert.ok((CAP * set.width) / l.w >= set.maxCap * 0.25, '"' + l.text + '" is set too small')
  }
})

test('one word, no words, accents and unknown characters never throw', () => {
  assert.deepEqual(texts('Sora'), ['Sora'])
  assert.deepEqual(billLines('   ', BILL.story), [])
  assert.equal(texts('Señor Łukasz ships 日本 today').join(' '), 'Señor Łukasz ships 日本 today')
  assert.ok(lineWidth('Ünïcödé') > 0)
})

test('a line is measured in capitals, with the face’s own kerning, to its ink', () => {
  const a = widths.advance as Record<string, number>
  assert.equal(lineWidth('av'), lineWidth('AV'))
  const ink = a.A + a.V + (widths.kern as Record<string, number>).AV - (widths.lsb as Record<string, number>).A - (widths.rsb as Record<string, number>).V
  assert.ok(Math.abs(lineWidth('AV') - ink) < 1e-9)
  // The sharp s becomes SS in capitals, as the browser sets it.
  assert.ok(Math.abs(lineWidth('ß') - lineWidth('SS')) < 1e-9)
})

test('a comma’s tail or an accent never touches the line beside it', () => {
  for (const set of Object.values(BILL)) for (const headline of HEADLINES) {
    const lines = billLines(headline, set), gap = billGap(lines, set)
    const size = (line: { w: number }) => Math.min(set.width / line.w, set.maxCap / CAP)
    lines.slice(1).forEach((line, i) => {
      const tail = lines[i].text.includes(',') ? size(lines[i]) * (widths.below as Record<string, number>)[','] : 0
      const accent = /[Éé]/.test(line.text) ? size(line) * (widths.above as Record<string, number>)['É'] : 0
      assert.ok(gap >= tail + accent, `"${lines[i].text}" over "${line.text}": ${gap.toFixed(1)} is less than ${(tail + accent).toFixed(1)}`)
    })
  }
  // A headline with neither keeps the gap it was drawn with.
  assert.equal(billGap(billLines(QUESTION, BILL.opening), BILL.opening), BILL.opening.gap)
})

test('a long hyphenated word may break after a hyphen, and no other word ever does', () => {
  const long = 'Rights-management-and-licensing-as-a-service startup sues'
  const broken = billLines(long, BILL.storyPhone)
  assert.ok(broken.some(l => l.tight), 'the long word is broken')
  for (const [i, l] of broken.entries()) if (l.tight) assert.ok(broken[i - 1].text.endsWith('-'), l.text)
  assert.equal(broken.map((l, i) => (i && !l.tight ? ' ' : '') + l.text).join(''), long)
  for (const plain of ['Epic bans AI training but champions AI in-house', 'The state-backed studio']) for (const set of Object.values(BILL))
    assert.ok(billLines(plain, set).every(l => !l.tight), plain)
})

test('a page’s name and the phone’s question are one run of text, whatever lines they are set in', () => {
  const words = (html: string) => html.replace(/<[^>]+>/g, '')
  const why = 'Why makeyourmindup exists'
  const name = renderToStaticMarkup(createElement(BillTitle, { text: why, set: BILL.titlePhone, desk: BILL.title, phone: ['Why make', 'yourmind', 'up exists'] }))
  assert.equal(words(name), why)
  const runs = billLines(QUESTION, BILL.opening).map(l => l.text)
  const question = renderToStaticMarkup(createElement(BillTitle, { text: QUESTION, set: BILL.openingPhone, desk: BILL.opening, runs }))
  assert.equal(words(question), QUESTION)
  assert.equal(question.match(/class="bill-run"/g)?.length, 2)
  assert.equal(question.match(/class="bill-l"/g)?.length, 4)
  // The Markdown copy of a page reads them the same way: no space added inside a word, none lost between two.
  for (const [html, text] of [[name, why], [question, QUESTION]])
    assert.equal(htmlToMarkdown('<main><h1>' + html + '</h1><p>After</p></main>', 'https://example.com/'), '# ' + text + '\n\nAfter\n')
})
