// The send gate and the one "Brain Food sent" value (lib/sending.ts, lib/send-gate.ts, scripts/check-sending.mjs,
// app/.well-known/publication.json/route.ts, the brain-food-sent job in .github/workflows/check.yml). Run: npm test.
import { describe, test, afterEach } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { spawnSync } from 'node:child_process'
import { ARCHIVE_LIMIT, archiveUrl, judge, MAX_AGE_DAYS, publication, readSending } from '../lib/sending'
import { addedLines, FEATURE_FILES, gated } from '../lib/send-gate'
import { GET } from '../app/.well-known/publication.json/route'

const NOW = new Date('2026-12-13T09:00:00Z')
const daysAgo = (d: number) => new Date(NOW.getTime() - d * 86_400_000).toISOString()
// The archive's own shape: only the fields readArchive reads. Invented titles and addresses.
const post = (title: string, date: string, slug = title.toLowerCase().replace(/[^a-z]+/g, '-')) => ({
  title,
  post_date: date,
  canonical_url: `https://home.makeyourmindup.ai/p/${slug}`,
  subtitle: 'A line',
})

describe('is Brain Food sending (lib/sending.ts)', () => {
  test('the archive is read 50 posts deep, from the publication on Substack', () => {
    assert.equal(ARCHIVE_LIMIT, 25)
    assert.equal(archiveUrl(), 'https://home.makeyourmindup.ai/api/v1/archive?sort=new&limit=25')
  })

  test('6 days old is sending', () => {
    const s = judge([post('Brain Food: Who decided the week?', daysAgo(6))], NOW)
    assert.equal(s.state, 'sending')
    assert.equal(s.last_brain_food_sent, daysAgo(6))
    assert.equal(s.age_days, 6)
  })

  test('8 days old is not sending', () => {
    const s = judge([post('Brain Food: Who decided the week?', daysAgo(8))], NOW)
    assert.equal(s.state, 'stale')
    assert.equal(s.last_brain_food_sent, daysAgo(8))
    assert.match(s.reason, /8 days old, more than 7/)
  })

  test('exactly 7 days old still counts; a minute past does not', () => {
    assert.equal(judge([post('Brain Food: A', daysAgo(MAX_AGE_DAYS))], NOW).state, 'sending')
    assert.equal(judge([post('Brain Food: A', daysAgo(MAX_AGE_DAYS + 1 / 1440))], NOW).state, 'stale')
  })

  test('an empty archive is unknown, never a pass', () => {
    const s = judge([], NOW)
    assert.equal(s.state, 'unknown')
    assert.equal(s.last_brain_food_sent, null)
    assert.equal(judge({ posts: [] }, NOW).state, 'unknown')
  })

  test('an archive that cannot be read, or answers with something else, is unknown', () => {
    assert.equal(judge(null, NOW, false).state, 'unknown')
    assert.equal(judge({ error: 'rate limited' }, NOW).state, 'unknown')
    assert.equal(judge('<html>', NOW).state, 'unknown')
  })

  test('a series post does not count, however new; only a title starting "Brain Food: " does', () => {
    const archive = [
      post('follow.the.money: Who pays for the model?', daysAgo(1)),
      post('VIDEO: Brain Food: the week in one minute', daysAgo(1), 'video'),
      post('What Brain Food: means', daysAgo(2), 'means'),
      post('Brain Food: Who decided the week?', daysAgo(9)),
    ]
    const s = judge(archive, NOW)
    assert.equal(s.state, 'stale')
    assert.equal(s.last_brain_food_sent, daysAgo(9))
  })

  test('posts but no Brain Food among them is not sending, with no date', () => {
    const s = judge([post('under.the.hood: A piece', daysAgo(1))], NOW)
    assert.equal(s.state, 'stale')
    assert.equal(s.last_brain_food_sent, null)
    assert.match(s.reason, /no Brain Food post in the newest 1/)
  })

  test('the newest Brain Food wins whatever order the archive lists them in', () => {
    const s = judge([post('Brain Food: Old', daysAgo(13), 'old'), post('Brain Food: New', daysAgo(6), 'new')], NOW)
    assert.equal(s.last_brain_food_sent, daysAgo(6))
  })

  test('the live read tries twice, then answers unknown; it reads the 50-deep archive', async () => {
    const urls: string[] = []
    const down = (async (url: string) => {
      urls.push(String(url))
      return new Response('no', { status: 503 })
    }) as unknown as typeof fetch
    const s = await readSending(NOW, down)
    assert.equal(s.state, 'unknown')
    assert.deepEqual(urls, [archiveUrl(), archiveUrl()])
    const up = (async () => Response.json([post('Brain Food: A', daysAgo(2))])) as unknown as typeof fetch
    assert.equal((await readSending(NOW, up)).state, 'sending')
  })

  test('publication.json carries the one value and fails closed', () => {
    const body = publication(judge([post('Brain Food: A', daysAgo(2))], NOW))
    assert.deepEqual(Object.keys(body).sort(), ['checked_at', 'last_brain_food_sent', 'max_age_days', 'newsletter', 'publication', 'schema', 'sending', 'state'])
    assert.equal(body.sending, true)
    assert.equal(body.last_brain_food_sent, daysAgo(2))
    const unknown = publication(judge(null, NOW, false))
    assert.equal(unknown.sending, false)
    assert.equal(unknown.state, 'unknown')
    assert.equal(unknown.last_brain_food_sent, null)
  })
})

describe('/.well-known/publication.json', () => {
  const realFetch = globalThis.fetch
  afterEach(() => {
    globalThis.fetch = realFetch
  })

  test('serves the value read live, readable from another site', async () => {
    const recent = new Date(Date.now() - 3 * 86_400_000).toISOString()
    globalThis.fetch = (async () => Response.json([post('Brain Food: A', recent)])) as unknown as typeof fetch
    const res = await GET()
    assert.equal(res.headers.get('access-control-allow-origin'), '*')
    const body = await res.json()
    assert.equal(body.sending, true)
    assert.equal(body.last_brain_food_sent, recent)
  })

  test('says unknown, never sending, when Substack does not answer', async () => {
    globalThis.fetch = (async () => {
      throw new Error('offline')
    }) as unknown as typeof fetch
    const body = await (await GET()).json()
    assert.equal(body.sending, false)
    assert.equal(body.state, 'unknown')
  })
})

describe('which pull requests the gate holds (lib/send-gate.ts)', () => {
  // Build 1 of the 8 Dec plan as it was committed (f0859e5): the counter, /go and cover CI. A repair build.
  const BUILD_1 = [
    '.github/workflows/check.yml',
    'apps/cover/app/[desk]/page.tsx',
    'apps/cover/app/api/subscribe/route.ts',
    'apps/cover/app/api/tally/route.ts',
    'apps/cover/app/creative-24/page.tsx',
    'apps/cover/app/edition/[date]/page.tsx',
    'apps/cover/app/editions/page.tsx',
    'apps/cover/app/go/[target]/route.ts',
    'apps/cover/app/page.tsx',
    'apps/cover/components/Tally.tsx',
    'apps/cover/components/TallyBeacon.tsx',
    'apps/cover/lib/go.ts',
    'apps/cover/lib/tally.ts',
    'apps/cover/package.json',
    'apps/cover/scripts/tally-read.mjs',
    'apps/cover/tests/go.test.ts',
    'apps/cover/tests/subscribe.test.ts',
    'apps/cover/tests/tally.test.ts',
    'now-notes/2026-12-08-cover-counter.md',
    'now-notes/2026-12-08-substack-reading.md',
    'package.json',
  ]

  test('a Build-1-shaped diff is not blocked', () => {
    const added = { 'apps/cover/app/page.tsx': ['      <Tally src="home" />'], 'apps/cover/components/Tally.tsx': ['export function Tally() {'] }
    assert.deepEqual(gated({ files: BUILD_1, added }), { gated: false, why: [] })
  })

  test('a Build-3-shaped diff (honest copy) is not blocked', () => {
    const files = [
      'apps/cover/content/site.json',
      'apps/cover/components/edition/Edition.tsx',
      'apps/cover/components/edition/CardsEdition.tsx',
      'apps/cover/components/edition/SectionPage.tsx',
      'apps/cover/components/edition/Subscribe.tsx',
      'apps/cover/components/Glance.tsx',
      'apps/cover/substack-kit/PAID.md',
      'apps/cover/content/members.json',
      'apps/cover/tests/paid-promise.test.ts',
    ]
    assert.equal(gated({ files, added: { 'apps/cover/components/edition/Edition.tsx': ['  <p>One email every Saturday.</p>'] } }).gated, false)
  })

  test('this gate itself is not blocked by itself', () => {
    const files = ['.github/workflows/check.yml', 'apps/cover/lib/sending.ts', 'apps/cover/lib/send-gate.ts', 'apps/cover/scripts/check-sending.mjs', 'apps/cover/app/.well-known/publication.json/route.ts', 'apps/cover/tests/send-gate.test.ts']
    assert.equal(gated({ files }).gated, false)
  })

  test('the feature builds are held: Save, the question card, the desk feeds and the hand-off', () => {
    assert.ok(gated({ files: ['apps/cover/components/edition/Save.tsx', 'apps/cover/lib/saves.ts'] }).gated)
    assert.ok(gated({ files: ['apps/cover/components/edition/Saved.tsx'] }).gated)
    assert.ok(gated({ files: ['apps/cover/app/q/page.tsx'] }).gated)
    assert.ok(gated({ files: ['apps/cover/app/q/[date]/opengraph-image.tsx'] }).gated)
    assert.ok(gated({ files: ['apps/cover/app/[desk]/feed.xml/route.ts'] }).gated)
    assert.ok(gated({ files: ['apps/cover/lib/handoff.ts'] }).gated)
    assert.ok(gated({ files: ['apps/cover/components/edition/Reading.tsx'] }).gated)
    // Near misses are not features.
    assert.equal(gated({ files: ['apps/cover/app/quiet/page.tsx', 'apps/cover/lib/saves.test.ts', 'apps/cover/app/[desk]/page.tsx'] }).gated, false)
  })

  test('a mount of Ask or Listen is held wherever it lands', () => {
    const v = gated({ files: ['apps/cover/components/edition/Edition.tsx'], added: { 'apps/cover/components/edition/Edition.tsx': ['        <Ask items={items} desk={desk} label={label} fixture={false} />'] } })
    assert.deepEqual(v, { gated: true, why: ['apps/cover/components/edition/Edition.tsx (mounts Ask or Listen)'] })
    assert.ok(gated({ files: ['apps/cover/app/page.tsx'], added: { 'apps/cover/app/page.tsx': ['<Listen stories={s} edition={e} />'] } }).gated)
    // A word in copy or a test is not a mount.
    assert.equal(gated({ files: ['apps/cover/app/page.tsx'], added: { 'apps/cover/app/page.tsx': ['<p>Ask about today</p>', '<Asking />'] } }).gated, false)
    assert.equal(gated({ files: ['apps/cover/tests/x.test.ts'], added: { 'apps/cover/tests/x.test.ts': ['<Ask />'] } }).gated, false)
  })

  test('added lines are read from git diff -U0 by path', () => {
    const patch = [
      'diff --git a/apps/cover/app/page.tsx b/apps/cover/app/page.tsx',
      '--- a/apps/cover/app/page.tsx',
      '+++ b/apps/cover/app/page.tsx',
      '@@ -1,0 +2 @@',
      '+      <Ask items={i} />',
      '-      <p>gone</p>',
      'diff --git a/old.tsx b/old.tsx',
      '--- a/old.tsx',
      '+++ /dev/null',
      '-x',
    ].join('\n')
    assert.deepEqual(addedLines(patch), { 'apps/cover/app/page.tsx': ['      <Ask items={i} />'] })
  })

  test('the gate is a job in Check, runs on every pull request, has no bypass, and calls the gate with the pull request range', () => {
    // In Check, the workflow the stray guard merges on, so a held pull request can never be merged as green.
    const yml = readFileSync(join(__dirname, '../../../.github/workflows/check.yml'), 'utf8')
    assert.match(yml, /^name: Check$/m)
    // Every pull request, with no paths filter to let a feature through unread.
    const on = yml.slice(yml.indexOf('\non:'), yml.indexOf('\njobs:'))
    assert.match(on, /pull_request:/)
    assert.doesNotMatch(on, /paths/)
    const job = yml.slice(yml.indexOf('\n  brain-food-sent:'))
    assert.ok(job.length > 20, 'check.yml has no brain-food-sent job')
    const code = job.replace(/^\s*#.*$/gm, '')
    assert.doesNotMatch(code, /label|continue-on-error/i)
    // Its one condition: a pull request (a push to main has no range to read).
    assert.deepEqual([...code.matchAll(/\bif:\s*(.*)$/gm)].map((m) => m[1].trim()), ["github.event_name == 'pull_request'"])
    assert.match(job, /fetch-depth: 0/)
    assert.match(job, /pull_request\.base\.sha/)
    assert.match(job, /pull_request\.head\.sha/)
    assert.match(job, /check-sending -- --gate "\$BASE_SHA" --head "\$HEAD_SHA"/)
    // With no paths filter, every named feature file reaches the gate, and the gate holds each one.
    for (const f of FEATURE_FILES) assert.ok(gated({ files: [f.replace(/\/\*\*$/, '/page.tsx')] }).gated, f)
  })
})

describe('scripts/check-sending.mjs', () => {
  const dir = mkdtempSync(join(tmpdir(), 'check-sending-'))
  const run = (archive: unknown, ...extra: string[]) => {
    const file = join(dir, `archive-${Math.random().toString(36).slice(2)}.json`)
    writeFileSync(file, typeof archive === 'string' ? archive : JSON.stringify(archive))
    return spawnSync(process.execPath, ['--import', 'tsx', 'scripts/check-sending.mjs', '--file', file, '--now', NOW.toISOString(), ...extra], {
      cwd: join(__dirname, '..'),
      encoding: 'utf8',
    })
  }

  test('exits 0 when sending, 1 when late, 2 when unknown', () => {
    const ok = run([post('Brain Food: A', daysAgo(6))])
    assert.equal(ok.status, 0, ok.stderr)
    assert.match(ok.stdout, /Brain Food: SENDING/)
    const late = run([post('Brain Food: A', daysAgo(8))])
    assert.equal(late.status, 1, late.stderr)
    assert.match(late.stdout, /NOT SENDING/)
    assert.equal(run([]).status, 2)
    assert.equal(run('not json').status, 2)
  })

  test('--out writes the publication.json body', () => {
    const out = join(dir, 'well-known', 'publication.json')
    assert.equal(run([post('Brain Food: A', daysAgo(2))], '--out', out).status, 0)
    const body = JSON.parse(readFileSync(out, 'utf8'))
    assert.equal(body.last_brain_food_sent, daysAgo(2))
    assert.equal(body.sending, true)
  })
})

describe('only a verifiable archive date can open the gate', () => {
  test('future, impossible or unzoned dates are not evidence', () => {
    const now = new Date('2026-03-03T09:00:00Z')
    for (const date of ['2026-03-03T09:00:01Z', '2026-02-30T09:00:00Z', '2026-03-02T09:00:00']) {
      assert.equal(judge([post('Brain Food: The week', date)], now).state, 'unknown', date)
    }
  })
  test('a bad row or future entry does not hide an older genuine one', () => {
    const s = judge([null, post('Brain Food: Tomorrow', daysAgo(-1)), post('Brain Food: Last week', daysAgo(8))], NOW)
    assert.equal(s.state, 'stale')
    assert.equal(s.last_brain_food_sent, daysAgo(8))
  })
  test('a matching title on another site is not a send', () => {
    assert.equal(judge([{ ...post('Brain Food: The week', daysAgo(1)), canonical_url: 'https://other.invalid/p/week' }], NOW).state, 'unknown')
  })
})
