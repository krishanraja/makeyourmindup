#!/usr/bin/env node
/**
 * Keeps NOW.md under its byte cap by itself, so a merge never fails the next pull request's size check
 * (Krish, 2 Dec 2026: "yes fix the NOW.md trim").
 *
 *   node scripts/qa/now-trim.mjs [--target <bytes>] [--dry-run]
 *
 * Every closeout note that reaches main adds a line to NOW.md (the harness fold). After each fold this moves the
 * oldest entries, verbatim, into the history log its `history_log` names (docs/history/LOG.md), until NOW.md is at or
 * under the target, which sits well below the cap so the next folds have room. The oldest "What changed recently"
 * entries go first, then the oldest dated lines under "Where it is right now". Each section keeps its newest lines.
 * Nothing else in NOW.md is touched: not the North Star line, the headings or the prose.
 */
import { readFileSync, writeFileSync } from 'node:fs'
// The cap itself is scripts/qa/now-size.mjs MAX_BYTES (16 KiB); that file runs its check on import, so the number is repeated here.
const MAX_BYTES = 16 * 1024

const args = process.argv.slice(2)
const at = args.indexOf('--target')
const target = at >= 0 ? Number(args[at + 1]) : MAX_BYTES - 2400
const dry = args.includes('--dry-run')
const path = 'NOW.md'

const text = readFileSync(path, 'utf8')
const logPath = text.match(/^history_log:\s*(\S+)/m)?.[1] ?? 'docs/history/LOG.md'
const size = (s) => Buffer.byteLength(s, 'utf8')
if (size(text) <= target) {
  console.log(`NOW.md is ${size(text)} bytes, at or under the ${target} byte target. Nothing to move.`)
  process.exit(0)
}

const lines = text.split('\n')
/** The bullets of a section as [start, end) line ranges, a bullet's indented continuation lines included. */
function bullets(heading) {
  const start = lines.findIndex((l) => l.startsWith('## ') && l.slice(3).startsWith(heading))
  if (start < 0) return []
  let end = lines.findIndex((l, i) => i > start && l.startsWith('## '))
  if (end < 0) end = lines.length
  const out = []
  for (let i = start + 1; i < end; i++) {
    if (!lines[i].startsWith('- ')) continue
    let j = i + 1
    while (j < end && /^ {2,}\S/.test(lines[j])) j++
    out.push([i, j])
    i = j - 1
  }
  return out
}

// Oldest last in both sections, so take from the end; keep the newest few so each section still says something.
const queue = [
  ...bullets('What changed recently').slice(3).reverse(),
  ...bullets('Where it is right now').slice(6).reverse(),
]
const drop = new Set()
const moved = []
let bytes = size(text)
for (const [a, b] of queue) {
  if (bytes <= target) break
  for (let i = a; i < b; i++) {
    drop.add(i)
    bytes -= size(lines[i]) + 1
  }
  moved.push(lines.slice(a, b).join('\n'))
}
if (!moved.length && size(text) <= MAX_BYTES) {
  console.log(`NOW.md is ${size(text)} bytes, over the ${target} byte target but under the ${MAX_BYTES} byte cap, with no older entries left to move. Nothing to do.`)
  process.exit(0)
}
if (!moved.length) {
  console.log(`NOW.md is ${size(text)} bytes and has no older entries left to move; trim it by hand.`)
  process.exit(1)
}
const kept = lines.filter((_, i) => !drop.has(i)).join('\n')

const day = new Date().toISOString().slice(0, 10)
const heading = `## ${day} (moved from NOW.md by scripts/qa/now-trim.mjs, to keep it under its size cap)`
let log = readFileSync(logPath, 'utf8')
const intro = log.match(/^Older entries rolled out of `NOW\.md`\..*$/m)
const block = moved.reverse().join('\n') + '\n' // the log runs newest first
if (log.includes(heading + '\n\n')) log = log.replace(heading + '\n\n', heading + '\n\n' + block)
else if (intro) log = log.replace(intro[0], intro[0] + '\n\n\n' + heading + '\n\n' + block.trimEnd())
else log = log.trimEnd() + '\n\n' + heading + '\n\n' + block

console.log(`Moved ${moved.length} entr${moved.length === 1 ? 'y' : 'ies'} to ${logPath}: NOW.md ${size(text)} -> ${size(kept)} bytes (target ${target}).`)
if (!dry) {
  writeFileSync(path, kept)
  writeFileSync(logPath, log)
}
