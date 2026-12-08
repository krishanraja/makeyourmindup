// Is Brain Food sending? Reads Substack's archive (the newest 50 posts), keeps the posts titled "Brain Food: " and
// judges the newest one (lib/sending.ts, the same rule /.well-known/publication.json serves).
//
//   npm run check-sending                         read live; print the verdict
//   npm run check-sending -- --json               the publication.json body instead
//   npm run check-sending -- --file archive.json  judge an exported archive answer instead of reading live
//   npm run check-sending -- --now 2026-12-13T09:00:00Z   judge as of another moment
//   npm run check-sending -- --out path.json      also write the publication.json body to a file
//   npm run check-sending -- --gate <base sha> [--head <sha>]
//                                                 the send gate: judge only when the pull request's own diff (base...head,
//                                                 head defaulting to HEAD) builds a feature (lib/send-gate.ts); any other
//                                                 diff passes at once
//
// Exits 0 when sending (or when the gate does not apply), 1 when the last Brain Food is more than 7 days old or none
// is in the archive, and 2 when the archive cannot be read: unknown, never a pass.
import { execFileSync } from 'node:child_process'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { dirname } from 'node:path'
import * as sendingModule from '../lib/sending.ts'
import * as gateModule from '../lib/send-gate.ts'

// The lib files load as CommonJS here (this package is not type: module), so their exports arrive on default.
const { judge, readSending, publication, MAX_AGE_DAYS } = sendingModule.default ?? sendingModule
const { gated, addedLines } = gateModule.default ?? gateModule

const args = process.argv.slice(2)
const flag = (name) => {
  const i = args.indexOf('--' + name)
  return i === -1 ? undefined : args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true
}

const base = flag('gate')
if (base !== undefined) {
  const head = flag('head') ?? 'HEAD'
  const sha = (v) => typeof v === 'string' && /^[0-9a-f]{7,40}$/i.test(v)
  if (!sha(base) || (head !== 'HEAD' && !sha(head))) {
    console.error('--gate takes the base commit sha, and --head the head commit sha')
    process.exit(2)
  }
  // Three dots: the pull request's own changes since it left the base, never what main gained since.
  const range = `${base}...${head}`
  // From the repository root, so paths read as lib/send-gate.ts names them.
  const git = (...a) => execFileSync('git', a, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  const root = git('rev-parse', '--show-toplevel').trim()
  const files = execFileSync('git', ['diff', '--name-only', range], { cwd: root, encoding: 'utf8' }).split('\n').filter(Boolean)
  const patch = execFileSync('git', ['diff', '-U0', range, '--', 'apps/cover/app', 'apps/cover/components'], {
    cwd: root,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  })
  const verdict = gated({ files, added: addedLines(patch) })
  if (!verdict.gated) {
    console.log(`send gate: not a feature change (${files.length} files); it passes whatever Brain Food's state`)
    process.exit(0)
  }
  console.log(`send gate: this pull request builds a feature:\n${verdict.why.map((w) => '  ' + w).join('\n')}`)
}

const nowArg = flag('now')
const now = typeof nowArg === 'string' ? new Date(nowArg) : new Date()
if (Number.isNaN(now.getTime())) {
  console.error('--now takes an ISO date and time')
  process.exit(2)
}

let result
const file = flag('file')
if (typeof file === 'string') {
  let raw = null, read = true
  try {
    raw = JSON.parse(await readFile(file, 'utf8'))
  } catch {
    read = false
  }
  result = judge(raw, now, read)
} else {
  result = await readSending(now)
}

const body = publication(result)
const out = flag('out')
if (typeof out === 'string') {
  await mkdir(dirname(out), { recursive: true })
  await writeFile(out, JSON.stringify(body, null, 2) + '\n')
}
if (flag('json')) console.log(JSON.stringify(body, null, 2))
else {
  const word = { sending: 'SENDING', stale: 'NOT SENDING', unknown: 'UNKNOWN' }[result.state]
  console.log(`Brain Food: ${word} (${result.reason}).${result.last_brain_food_sent ? ` Last sent ${result.last_brain_food_sent}.` : ''}`)
  if (base !== undefined && result.state !== 'sending') {
    console.log(`The gate holds feature builds until a Brain Food post is ${MAX_AGE_DAYS} days old or less. There is no bypass: send Brain Food.`)
  }
}
process.exit(result.state === 'sending' ? 0 : result.state === 'stale' ? 1 : 2)
