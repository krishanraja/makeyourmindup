// Read a live answer page and say whether it may be declared shipped. It only reads; it declares nothing.
//
//   npm run check-answer -- <slug>                          the conditions, read live
//   npm run check-answer -- <slug> --live-at <date and time>  the same, then the entry for the growth engine to declare
//
// --live-at is when the production deployment that carried the page went live, as Vercel shows it, with its time zone.
// It is never guessed: without it no entry is printed. Exit 0 ready, 1 not ready, 2 could not be read or asked wrongly.
import * as answersModule from '../lib/answers.ts'
import * as liveModule from '../lib/answer-live.ts'
import * as discoveryModule from '../lib/discovery.ts'

const unwrap = <T,>(m: T) => ((m as { default?: T }).default ?? m)
const { ANSWERS, answerPath } = unwrap(answersModule)
const { declaration, notReady } = unwrap(liveModule)
const { absolute } = unwrap(discoveryModule)

const [slug, ...rest] = process.argv.slice(2)
const at = rest[0] === '--live-at' ? rest[1] : undefined
const answer = ANSWERS.find(a => a.slug === slug)
if (!answer || (rest.length && !at)) {
  console.error(answer ? 'Use --live-at <date and time>' : 'No approved answer has the slug ' + slug + '. Known: ' + (ANSWERS.map(a => a.slug).join(', ') || 'none'))
  process.exit(2)
}
try {
  // A redirect is not the page: the address declared must answer by itself.
  const read = (path: string) => fetch(absolute(path), { redirect: 'manual', headers: { 'user-agent': 'makeyourmindup-cover' }, signal: AbortSignal.timeout(15_000) })
  const [page, robots] = await Promise.all([read(answerPath(slug)), read('/robots.txt')])
  if (!robots.ok) throw new Error('robots.txt answered ' + robots.status)
  const reasons = notReady(answer, { status: page.status, robotsHeader: page.headers.get('x-robots-tag'), html: await page.text(), robotsTxt: await robots.text() })
  if (reasons.length) {
    console.error('NOT READY ' + absolute(answerPath(slug)) + '\n' + reasons.map(r => '- ' + r).join('\n'))
    process.exit(1)
  }
  console.log('READY ' + absolute(answerPath(slug)))
  const entry = declaration(answer, at, new Date())
  if (entry) console.log(JSON.stringify(entry, null, 2))
  else if (at) { console.error('--live-at must be a full date and time with its zone, on or after the approval and not in the future'); process.exit(2) }
  else console.log('Not declared: give --live-at, the moment it went live, to print the entry.')
} catch (e) {
  console.error('NOT READ: ' + (e as Error).message)
  process.exit(2)
}
