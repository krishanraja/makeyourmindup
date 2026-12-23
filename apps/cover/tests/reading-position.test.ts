import { describe, test } from 'node:test'
import assert from 'node:assert/strict'
import { readingShift } from '../components/edition/reading-position'

describe('Keep the focused story in view as the reader changes text size or width', () => {
  test('a visible headline does not move, including the exact edges', () => {
    assert.equal(readingShift({ top: 144, bottom: 210 }, 69, 900), 0)
    assert.equal(readingShift({ top: 69, bottom: 390 }, 69, 390), 0)
  })
  test('brings a displaced title back below the sticky header', () => {
    for (const top of [957, 2010, -1297]) {
      const by = readingShift({ top, bottom: top + 73 }, 69, 600)
      assert.equal(top - by, 85)
    }
  })
  test('respects a tall title or a viewport with no room for two margins', () => {
    assert.equal(readingShift({ top: 530, bottom: 1030 }, 69, 390), 461)
    assert.equal(readingShift({ top: 360, bottom: 671 }, 69, 390), 286)
    assert.equal(readingShift({ top: 69, bottom: 840 }, 69, 390), 0)
  })
  test('a hidden or empty reader leaves the viewport alone', () => {
    assert.equal(readingShift({ top: 0, bottom: 0 }, 69, 900), 0)
    assert.equal(readingShift({ top: 360, bottom: 390 }, 106, 106), 0)
  })
})
