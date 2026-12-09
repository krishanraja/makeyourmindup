// Read the site counter back: counts only, by from and src (lib/tally.ts, mym_site_counts in the fleet database).
//
//   npm run tally -- --days 7                 the last 7 days, read live
//   npm run tally -- --days 7 --file rows.json  the same, from an exported list of rows
//   npm run tally -- --days 7 --json           the summary as JSON
//
// A live read needs MYM_COUNTER_URL and MYM_TALLY_READ_KEY in your own shell: a key for the role mym_site_reader,
// which can select the counts and nothing else (never the service key), kept on your machine and never in Vercel.
// Without them, and with no --file, it prints NOT READ and exits 2: unknown, never zero. It exits 1 when a day in the
// range has no beat (the counter did not write that day) or is suspect, so the seven-day test can be read by its code.
import { readFile } from 'node:fs/promises'
import * as tally from '../lib/tally.ts'

// lib/tally.ts loads as CommonJS here (this package is not type: module), so its exports arrive on default.
const { dayOf, desksCounts, desksTest, qTest, summarise } = tally.default ?? tally

const args = process.argv.slice(2)
const flag = (name) => {
  const i = args.indexOf('--' + name)
  return i === -1 ? undefined : args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true
}
const days = Number(flag('days') || 7)
if (!Number.isInteger(days) || days < 1 || days > 90) {
  console.error('--days takes a whole number from 1 to 90')
  process.exit(2)
}
const today = typeof flag('today') === 'string' ? flag('today') : dayOf(new Date())
const since = dayOf(new Date(Date.parse(today + 'T00:00:00Z') - (days + 7) * 86_400_000))

async function liveRows() {
  const url = process.env.MYM_COUNTER_URL?.trim().replace(/\/+$/, '')
  const key = process.env.MYM_TALLY_READ_KEY?.trim()
  if (!url || !key) return null
  const res = await fetch(`${url}/rest/v1/mym_site_counts?select=day,event,from_door,src,n&day=gte.${since}&order=day.asc`, {
    headers: { apikey: key, authorization: `Bearer ${key}` },
  })
  if (!res.ok) throw new Error(`the counter answered ${res.status}`)
  return res.json()
}

let rows
try {
  const file = flag('file')
  rows = typeof file === 'string' ? JSON.parse(await readFile(file, 'utf8')) : await liveRows()
} catch (e) {
  console.error(`NOT READ: ${e.message}`)
  process.exit(2)
}
if (!rows) {
  console.error('NOT READ: no MYM_COUNTER_URL and MYM_TALLY_READ_KEY in this shell, and no --file. Unknown, not zero.')
  process.exit(2)
}

const s = summarise(rows.map((r) => ({ ...r, n: Number(r.n) })), days, today)
if (flag('json')) {
  console.log(JSON.stringify(s, null, 2))
} else {
  const line = (counts) => Object.entries(counts).sort(([a], [b]) => a.localeCompare(b)).map(([e, n]) => `${e} ${n}`).join(', ')
  console.log(`makeyourmindup.ai, ${s.from} to ${s.to} (UTC), counts only`)
  console.log(`Visits ${s.visits}. Saves ${s.saves}. Sign-ups ${s.signups}. Clicks through /go ${s.clicks}.`)
  console.log(`The question card (/q): ${s.qOpens} opens, ${s.socialQOpens} from the social channels, which brought ${s.socialSignups} sign-ups.` +
    (days === 7 ? ` Seven-day test: ${qTest(s)}.` : ''))
  const d = desksCounts(s)
  console.log(`My desks: ${d.setters} desk choices, ${d.several} of them two or more desks; ${d.asked} questions asked, ${d.answered} answered; ${d.deskSignups} sign-ups from desk pages.` +
    (days === 7 ? (({ ask, chips, all }) => ` Seven-day test: ${all} (Ask ${ask}, the chips ${chips}).`)(desksTest(s)) : ''))
  console.log('\nBy from:')
  for (const [from, counts] of Object.entries(s.byFrom).sort()) console.log(`  ${from}: ${line(counts)}`)
  console.log('\nBy src:')
  for (const [src, counts] of Object.entries(s.bySrc).sort()) console.log(`  ${src}: ${line(counts)}`)
  console.log('\nBy day (visits, all events, flag):')
  for (const d of s.days) console.log(`  ${d.day}  ${String(d.visits).padStart(5)}  ${String(d.total).padStart(5)}  ${d.flag}`)
  console.log(`\nDays the counter did not write (no beat): ${s.missing} of ${days}. Suspect days: ${s.suspect}.`)
}
process.exit(s.missing || s.suspect ? 1 : 0)
