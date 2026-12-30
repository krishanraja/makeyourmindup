// The paid promise (Build 3 of the plan approved on 8 Dec 2026, "Substack and the site tell the truth"): what the
// paid plans promise is said the same way in PAID.md (the Substack copy), content/members.json (the members page),
// content/site.json (the members line on the Brain Food sheet and the end of the edition) and the media kit; no price
// appears in any of it; and SETTINGS.md is the checklist that puts it into Substack. Run: npm test.
import { describe, test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { goTarget, TARGETS } from '../lib/go'
import { srcOf } from '../lib/tally'
// @ts-expect-error: the kill list is a plain .mjs module with no types
import { check } from '../../../scripts/qa/kill-list.mjs'

const root = join(__dirname, '..')
const read = (...p: string[]) => readFileSync(join(root, ...p), 'utf8')
const site = JSON.parse(read('content', 'site.json'))
const members = JSON.parse(read('content', 'members.json'))
const paid = read('substack-kit', 'PAID.md')
const settings = read('substack-kit', 'SETTINGS.md')
const kit = readFileSync(join(root, '..', '..', 'project-documentation', '01_MEDIA_KIT.md'), 'utf8')

/** The text under a markdown heading, up to the next heading of the same or a higher level. */
function section(text: string, heading: string): string {
  const lines = text.split('\n')
  const start = lines.findIndex((l) => l.trim() === heading)
  assert.ok(start >= 0, `no heading ${heading}`)
  const level = heading.indexOf(' ')
  const end = lines.findIndex((l, i) => i > start && /^#+ /.test(l) && l.indexOf(' ') <= level)
  return lines.slice(start + 1, end < 0 ? undefined : end).join('\n')
}
/** The "- " lines under a "Name (n box...):" label in PAID.md's benefits section. */
function boxes(text: string, label: string): string[] {
  const at = text.indexOf(label)
  assert.ok(at >= 0, `no ${label}`)
  const after = text.slice(at + label.length).split('\n').slice(1)
  const out: string[] = []
  for (const line of after) {
    if (line.startsWith('- ')) out.push(line.slice(2))
    else if (line.trim() && out.length) break
  }
  return out
}
/** Fenced blocks of a markdown file. */
const fenced = (text: string) => [...text.matchAll(/```\n([\s\S]*?)```/g)].map((m) => m[1])

// A price, in any form the copy could carry one: a currency sign or code by a number, or a rate.
const PRICE = /[$£€]\s?\d|\d\s?(?:usd|gbp|eur|dollars?|pounds?)\b|\b(?:usd|gbp|eur)\s?\d|\bper (?:month|year)\b|\/\s?(?:month|year|mo|yr)\b/i

const paidWelcome = section(paid, '## Welcome email to paid subscribers')
const benefits = section(paid, '## Subscription benefits (Settings, Payments)')

describe('the members code', () => {
  test('the paid welcome email carries the code as a placeholder, so the members page hint is true', () => {
    assert.match(paidWelcome, /\[MEMBERS CODE\]/)
    assert.doesNotMatch(paidWelcome, /reply and we will send you the code/i)
    assert.match(members.form.hint, /paid welcome email/)
  })
  test('a reader without the code is told to reply, never sent back to the welcome email in a circle', () => {
    assert.match(members.form.hint, /reply to any of our emails/i)
    assert.doesNotMatch(members.form.wrong, /check your welcome email/i)
    assert.match(members.form.wrong, /reply to any of our emails/i)
  })
  test('no code value is ever written into the kit, only the placeholder', () => {
    for (const text of [paid, settings]) {
      assert.doesNotMatch(text, /MEMBERS_CODE\s*[=:]\s*\S/)
      const filled = [...text.matchAll(/members code is ([^\s.]+)/gi)].map((m) => m[1])
      for (const v of filled) assert.equal(v, '[MEMBERS')
    }
  })
})

describe('the members line', () => {
  test('site.json holds it once, with the agreed words and the /go exit', () => {
    assert.equal(site.membersLine.text, 'Members get the working files behind our pieces.')
    const href = new URL(site.membersLine.href, 'https://www.makeyourmindup.ai')
    assert.equal(href.pathname, '/go/upgrade')
    assert.equal(href.searchParams.get('from'), 'mym')
    assert.equal(href.searchParams.get('src'), 'members')
  })
  test('the link is counted as go:upgrade from mym, members and lands on the plans page', () => {
    assert.equal(TARGETS.upgrade.open, true)
    const href = new URL(site.membersLine.href, 'https://www.makeyourmindup.ai')
    const go = goTarget('upgrade', href.searchParams)!
    assert.equal(go.event, 'go:upgrade')
    assert.equal(go.from, 'mym')
    assert.equal(go.src, 'members')
    const to = new URL(go.location)
    assert.equal(to.origin + to.pathname, 'https://home.makeyourmindup.ai/subscribe')
  })
  test('the perk it names is on every paid plan, on the members page and in the media kit', () => {
    assert.match(site.membersLine.text, /files/)
    assert.match(benefits, /Every paid plan: diagrams and artifacts as files/)
    assert.match(members.lead, /files/)
    assert.ok(members.pieces.length > 0)
    assert.match(section(kit, '## Free and paid'), /reusable files/)
  })
  test('the members page sends a reader who is not a member to the plans through /go, with a surface of its own', () => {
    const href = new URL(members.upgrade.href, 'https://www.makeyourmindup.ai')
    assert.equal(href.pathname, '/go/upgrade')
    assert.equal(href.searchParams.get('from'), 'mym')
    const src = href.searchParams.get('src')!
    assert.equal(srcOf(src), src)
    assert.notEqual(src, 'members')
  })
  test('the Brain Food sheet, the phone sheet and the end of the edition show it; every surface reads Brain Food from site.json', () => {
    const files = ['components/edition/Subscribe.tsx', 'components/edition/Edition.tsx', 'components/edition/CardsEdition.tsx', 'components/Glance.tsx', 'components/edition/SectionPage.tsx']
    const src = Object.fromEntries(files.map((f) => [f, read(f)]))
    assert.match(src['components/edition/Subscribe.tsx'], /SITE\.membersLine\.href/)
    assert.match(src['components/edition/Subscribe.tsx'], /<SubscribeForm autoFocus \/>\s*<MembersLine \/>/)
    assert.match(src['components/edition/Edition.tsx'], /<MembersLine \/>/)
    assert.match(src['components/edition/CardsEdition.tsx'], /<MembersLine /)
    for (const f of files) {
      assert.match(src[f], /SITE\.brainFood\./, f)
      assert.doesNotMatch(src[f], /Brain Food: Weekly Digest|one email every Saturday/, f)
    }
  })
})

describe('the plans, as Substack shows them', () => {
  test('the three paid boxes show on every paid card, so each names the plans it is true for', () => {
    const paidLines = boxes(benefits, 'Paid (3 boxes):')
    assert.equal(paidLines.length, 3)
    for (const line of paidLines) assert.match(line, /^(Every paid plan|Annual and founding): /, line)
    const founding = boxes(benefits, 'Founding (1 box):')
    assert.equal(founding.length, 1)
    assert.match(founding[0], /^Founding: /)
    assert.doesNotMatch(founding[0], /annual plan/i)
  })
  test('the perks PAID.md promises are the perks the media kit records, until a ruling changes both together', () => {
    const free = section(kit, '## Free and paid').toLowerCase()
    const copy = paid.toLowerCase()
    for (const perk of ['audio editions', 'live session', 'real-or-theatre desk', 'brain module', 'check-in'])
      assert.equal(copy.includes(perk), free.includes(perk), perk)
  })
})

describe('no price', () => {
  test('no price appears in the paid copy, the settings checklist, the members page or the site lines', () => {
    const texts: Record<string, string> = {
      'PAID.md': paid,
      'SETTINGS.md': settings,
      'members.json': JSON.stringify(members),
      'site.json brainFood': JSON.stringify(site.brainFood),
      'site.json membersLine': JSON.stringify(site.membersLine),
    }
    for (const [name, text] of Object.entries(texts)) assert.doesNotMatch(text, PRICE, name)
  })
  test('the price check can fail', () => {
    for (const bad of ['£7/month', '$81 a year', '81 USD', 'GBP 65', 'eight dollars per month']) assert.match(bad, PRICE, bad)
  })
})

describe('SETTINGS.md, the Substack checklist', () => {
  const rows = settings.split('\n').filter((l) => /^\| \d+ \|/.test(l))
  test('it is numbered 1 to n, and every row has a read-back column', () => {
    assert.ok(rows.length >= 10)
    rows.forEach((row, i) => {
      const cells = row.split('|').slice(1, -1)
      assert.equal(cells.length, 4, row)
      assert.equal(Number(cells[0].trim()), i + 1)
    })
    assert.match(settings, /\| # \| Where \| Change \| Read-back \(date, what you saw\) \|/)
  })
  test('it covers each Substack fix in this build', () => {
    const all = rows.join('\n')
    for (const need of [/Add new subscribers by default/, /stray ">"/, /welcome email for paid subscribers/, /\[MEMBERS CODE\]/, /Subscription benefits/, /25% off for 3 months/, /gift programme message/, /One cadence/, /Pending/])
      assert.match(all, need)
  })
  test('the perks stay by his ruling, each has a proof that it is made, and the way back needs a new Ruling line', () => {
    const pending = section(settings, '## 11. Pending: the perks that are not delivered yet')
    assert.match(pending, /\*\*Status: both stay, and both get made\.\*\*/)
    assert.match(pending, /"Keep both and make them"/)
    assert.equal((pending.match(/Done when/g) ?? []).length, 2)
    assert.match(pending, /Ruling \(Krish, 2026-12-DD\): /)
    assert.match(pending, /labelled `keep`/)
    assert.match(pending, /seven-day test/)
    const pendingBoxes = fenced(pending)[1].trim().split('\n')
    assert.equal(pendingBoxes.length, 4)
    for (const line of pendingBoxes) assert.doesNotMatch(line, /audio|live session/i)
  })
  test('every block meant for a reader passes the kill list in the paid-tier scope', () => {
    const blocks = fenced(settings).filter((b) => !b.startsWith('Ruling ('))
    assert.ok(blocks.length >= 8)
    for (const block of blocks) {
      const { findings } = check(`---\nkill_list_scope: paid_tier\n---\n${block}`, { path: 'SETTINGS.md' })
      const vetoes = findings.filter((f: { level: string }) => f.level === 'veto')
      assert.deepEqual(vetoes, [], block)
    }
  })
  test('every section description promises no email but the Saturday one', () => {
    const descriptions = fenced(section(settings, '## 2. Section descriptions'))
    assert.equal(descriptions.length, 3)
    for (const d of descriptions) {
      assert.doesNotMatch(d, /^>/)
      assert.match(d, /No email of its own: the week's pieces reach you in Brain Food, every Saturday\./)
    }
  })
})
