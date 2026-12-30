// The reader's screens, checked in a browser on the built site: the magazine, layout audit and sign-up journey.
//
//   npm run check-reader                 build the site on a frozen edition, then run all checks
//   npm run check-reader -- --built      use the build already in .next (it must have been made by this script)
//   npm run check-reader -- --only audit (or magazine or journey)
//
// It spends nothing and reaches nobody. The edition is content/edition-snapshot.json, served from this computer as
// today's, with every optional block filled to the longest text the site accepts, so a short news day cannot hide a
// line that does not fit. The site's own server is refused every address outside this computer, so the result depends
// on this repository alone: never on the day's news, Substack or the content engine.
import { spawn } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const flag = name => process.argv.includes(name)
const only = flag('--only') ? process.argv[process.argv.indexOf('--only') + 1] : null
const SUBSTACK = JSON.parse(readFileSync(join(root, 'content/config.json'), 'utf8')).substackUrl
const CHECKS = { magazine: 'check-magazine.mjs', audit: 'audit-layout.mjs', journey: 'check-subscribe-journey.mjs' }
if (only && !CHECKS[only]) throw new Error('--only takes magazine, audit or journey')

/** Invented filler, in words as long as real ones, cut to exactly the length the site accepts. */
function filler(length, start = '', end = '') {
  const words = 'the soundtrack licensing department at an independent broadcaster renegotiates international redistribution '
  return start + words.repeat(Math.ceil(length / words.length) + 1).slice(0, length - start.length - end.length - 1).trimEnd() + 'n' + end
}

/** The frozen edition as today's, with each optional block at its longest (the limits are in lib/hub.ts). */
function edition(day) {
  const snapshot = JSON.parse(readFileSync(join(root, 'content/edition-snapshot.json'), 'utf8'))
  const url = 'https://www.example.com/story'
  const voice = i => ({ text: filler(400), author: filler(60 - 2, i + ' '), platform: i % 2 ? 'youtube' : 'reddit', likes: 12345, url })
  const story = i => ({ id: 'lane-' + i, date: snapshot.edition_date, source: 'Example Broadcasting Corporation', url: url + i, headline: filler(110), dek: filler(240), why: filler(240) })
  const seen = new Set()
  snapshot.items.forEach((item, i) => {
    if (seen.has(item.subsector)) return
    seen.add(item.subsector)
    item.question = filler(200, '', '?')
    item.voices = [1, 2, 3, 4, 5].map(voice)
  })
  // The publication's own pieces, as the live hub sends them: one of them takes second place among the three stories,
  // with its cover shown whole. Until 26 Dec 2026 the frozen edition had none, and a cover that ran past the edge of a
  // tablet passed every check. Ten days old, so the piece never leads; its question and comments are at their longest.
  const pieces = snapshot.pieces.map((piece, i) => ({ ...piece, link: SUBSTACK + '/p/frozen-piece-' + (i + 1), blurb: filler(200),
    date: new Date(Date.parse(day) - (10 + i) * 864e5).toISOString().slice(0, 10) }))
  const key = piece => piece.link.toLowerCase()
  return {
    ...snapshot,
    pieces,
    piece_questions: Object.fromEntries(pieces.map(piece => [key(piece), filler(200, '', '?')])),
    piece_voices: Object.fromEntries(pieces.map(piece => [key(piece), [1, 2, 3].map(voice)])),
    edition_date: day,
    generated_at: new Date(Date.now() - 60_000).toISOString(),
    trends: [{ key: 'big_tech', label: 'Big tech moves', line: '', moving: null, why: null, items: [1, 2, 3].map(story) }],
    week_cards: snapshot.subsectors.map(room => ({
      subsector: room.key, story_id: snapshot.items.find(i => i.subsector === room.key).id, date: snapshot.edition_date,
      headline: filler(110), change: filler(260), you: filler(260, 'If you '), source: 'Example Broadcasting Corporation', url,
    })),
  }
}

const listen = server => new Promise(done => server.listen(0, '127.0.0.1', () => done(server.address().port)))
async function freePort() {
  const server = createServer()
  const port = await listen(server)
  await new Promise(done => server.close(done))
  return port
}
function run(command, args, env) {
  return new Promise((done, fail) => {
    const child = spawn(command, args, { cwd: root, stdio: 'inherit', env: { ...process.env, ...env } })
    child.on('error', fail)
    child.on('exit', code => done(code ?? 1))
  })
}

// Loaded into the site's own processes before Next: a request that would leave this computer fails as if the network were down.
const offline = "const real=globalThis.fetch;globalThis.fetch=(input,init)=>{const url=new URL(input.url??input);" +
  "return ['localhost','127.0.0.1'].includes(url.hostname)?real(input,init):Promise.reject(new TypeError('check-reader: no outside network'))}"

// The day is read once, so a run that crosses midnight still serves the edition the site was built with.
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London', dateStyle: 'short' }).format(new Date())
const hub = createServer((req, res) => {
  const asked = new URL(req.url, 'http://hub').searchParams
  const body = asked.has('archive') ? { ok: true, dates: [today] } : edition(today)
  if (asked.has('date') && asked.get('date') !== today) return res.writeHead(404).end()
  res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify(body))
})

const executable = process.env.CHROME_PATH || chromium.executablePath()
if (!existsSync(executable)) throw new Error('No browser at ' + executable + '. Set CHROME_PATH, or run: npx playwright-core install chromium')

const failed = []
let site
try {
  const env = {
    HUB_URL: 'http://127.0.0.1:' + (await listen(hub)) + '/today',
    NODE_OPTIONS: '--import=data:text/javascript,' + encodeURIComponent(offline),
    NEXT_TELEMETRY_DISABLED: '1',
  }
  if (!flag('--built') && await run('npx', ['next', 'build'], env)) throw new Error('The site did not build')

  const port = await freePort()
  const origin = 'http://localhost:' + port
  site = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-p', String(port)], { cwd: root, stdio: 'ignore', env: { ...process.env, ...env } })
  for (let tries = 0; ; tries++) {
    // The page itself, not only an answer: without the frozen edition every check below would be about the error page.
    const page = await fetch(origin).then(r => r.text()).catch(() => '')
    // Its own piece is among the three, or the cover's checks would pass over nothing.
    if (page.includes('k-tcard') && page.includes('c-story') && page.includes('is-cover')) break
    if (tries > 60) throw new Error(page ? 'The site is up and is not showing the frozen edition' : 'The site did not start')
    await new Promise(done => setTimeout(done, 500))
  }
  for (const [name, script] of Object.entries(CHECKS)) {
    if (only && only !== name) continue
    const started = Date.now()
    const code = await run(process.execPath, ['scripts/' + script, origin], { CHROME_PATH: executable, PLAYWRIGHT_CHROMIUM: executable, FROZEN: '1' })
    console.log((code ? 'FAIL ' : 'PASS ') + name + ' (' + Math.round((Date.now() - started) / 1000) + 's)')
    if (code) failed.push(name)
  }
} finally {
  site?.kill()
  hub.close()
}
if (failed.length) process.exit(1)
