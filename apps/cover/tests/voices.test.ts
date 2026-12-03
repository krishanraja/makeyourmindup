// What people are saying (3 Dec 2026): public comments on a story, word for word, shown only when the
// edition carries at least two that pass the shape check. The site never makes one up and never fetches one.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import raw from '../content/edition-snapshot.json'
import { parseSnapshot, pieceKey, voices, VOICES_MAX, type Piece } from '../lib/hub'
import { ownPick, pieceStory } from '../lib/edition'

const v = (text: string, extra: Record<string, unknown> = {}) =>
  ({ text, author: '@someone', platform: 'youtube', url: 'https://www.youtube.com/watch?v=abc', ...extra })

test('a quote keeps its words exactly, loses the @ from its author and keeps a whole like count', () => {
  const out = voices([v('The KLF did it 27 years ago....\nAnd they were actually good.', { likes: 22 }), v('At least own the fact that it’s AI.')])
  assert.deepEqual(out, [
    { text: 'The KLF did it 27 years ago.... And they were actually good.', author: 'someone', platform: 'youtube', url: 'https://www.youtube.com/watch?v=abc', likes: 22 },
    { text: 'At least own the fact that it’s AI.', author: 'someone', platform: 'youtube', url: 'https://www.youtube.com/watch?v=abc' },
  ])
})

test('a bad quote is dropped, never the rest', () => {
  const good = v('A fair point.')
  assert.equal(voices([good, v('x', { url: 'http://example.org' }), good])?.length, 2)
  assert.equal(voices([good, v('x', { platform: 'tiktok' }), good])?.length, 2)
  assert.equal(voices([good, v('x'.repeat(401)), good])?.length, 2)
  assert.equal(voices([good, v('  '), good])?.length, 2)
  assert.equal(voices([good, { ...good, author: '' }, good])?.length, 2)
  assert.equal(voices([good, v('ok', { likes: -1 })])?.[1].likes, undefined)
  assert.equal(voices([good, v('ok', { likes: 2.5 })])?.[1].likes, undefined)
})

test('more than five is cut to five; fewer than two shows nothing', () => {
  assert.equal(voices(Array.from({ length: 9 }, (_, i) => v('Quote ' + i)))?.length, VOICES_MAX)
  assert.equal(voices([v('Only one')]), undefined)
  assert.equal(voices([]), undefined)
  assert.equal(voices('not a list'), undefined)
})

test('a news story carries its quotes; an edition without any reads exactly as before', () => {
  const snap = parseSnapshot(raw)
  assert.deepEqual(snap.piece_voices, {})
  assert.ok(snap.items.every((i) => i.voices === undefined))
  const first = (raw as { items: Record<string, unknown>[] }).items[0]
  const withQuotes = parseSnapshot({ ...raw, items: [{ ...first, voices: [v('One'), v('Two')] }] })
  assert.equal(withQuotes.items[0].voices?.length, 2)
})

test('our own piece takes its quotes from piece_voices, keyed like piece_questions', () => {
  const link = 'https://home.makeyourmindup.ai/p/a-reiki-master-wrote-a-uk-number'
  const snap = parseSnapshot({ ...raw, piece_voices: { [pieceKey(link)]: [v('One'), v('Two')], 'http://bad': [v('One'), v('Two')] } })
  assert.deepEqual(Object.keys(snap.piece_voices), [pieceKey(link)])
  const piece: Piece = { link, title: 'A Reiki master wrote a UK number one', date: snap.edition_date + 'T07:00:00Z', blurb: 'b', image: 'https://substackcdn.com/x.png' }
  const pick = ownPick([piece], snap)
  assert.equal(pick?.piece.voices?.length, 2)
  assert.equal(ownPick([{ ...piece, link: link + '-other' }], snap)?.piece.voices, undefined)
})

test('a piece is marked as a cover only when it has its Substack picture', () => {
  const p = { link: 'https://home.makeyourmindup.ai/p/x', title: 'T', date: '2026-12-03', blurb: 'b' }
  assert.equal(pieceStory({ ...p, image: 'https://substackcdn.com/x.png' }, {}).own?.cover, true)
  assert.equal(pieceStory(p, {}).own?.cover, false)
})
