// My desks (Build 6, lib/my-desks.ts) as it was built: reads the prerendered pages in .next after `npm run build` and
// checks they match NEXT_PUBLIC_MY_DESKS in this shell. Off (the default): no My desks words on the front page, a desk
// page, the archive or the privacy page, and a desk feed answers 404. On (exactly 1): each of them is there and the feed
// answers 200. The words are read from content/site.json myDesks, never typed here. Run after a build with the same
// environment: npm run build && npm run check-desks. Exit 1 names every page that does not match.
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const app = new URL('../.next/server/app/', import.meta.url).pathname
const site = JSON.parse(readFileSync(new URL('../content/site.json', import.meta.url), 'utf8'))
const d = site.myDesks
const on = process.env.NEXT_PUBLIC_MY_DESKS === '1'

if (!existsSync(join(app, 'index.html'))) {
  console.error('NOT CHECKED: no prerendered pages in .next. Run npm run build first, with the same environment.')
  process.exit(2)
}

// React writes an apostrophe as &#x27; and an ampersand as &amp;, so look for the words either way.
const html = (t) => t.replace(/&/g, '&amp;').replace(/'/g, '&#x27;')
const has = (page, words) => {
  const text = readFileSync(join(app, page), 'utf8')
  return text.includes(words) || text.includes(html(words))
}

const pages = [
  ['index.html', d.pick, 'the desk chips on the front page'],
  ['index.html', d.ask.heading, 'Listen and Ask about this week under the three'],
  ['music.html', d.follow.heading, 'Follow this desk on a desk page'],
  ['editions.html', d.follow.archiveHeading, 'Follow a desk in the archive'],
  ['privacy.html', d.privacy, 'what My desks counts, on the privacy page'],
]
const wrong = []
for (const [page, words, what] of pages) {
  if (!existsSync(join(app, page))) wrong.push(`${page}: not prerendered, so ${what} was not checked`)
  else if (has(page, words) !== on) wrong.push(`${page}: ${what} is ${on ? 'missing' : 'drawn'} with the switch ${on ? 'on' : 'off'}`)
}
const meta = join(app, 'music', 'feed.xml.meta')
const status = existsSync(meta) ? JSON.parse(readFileSync(meta, 'utf8')).status ?? 200 : null
if (status !== (on ? 200 : 404)) wrong.push(`music/feed.xml: status ${status ?? 'not prerendered'}, expected ${on ? 200 : 404}`)

if (wrong.length) {
  console.error(`My desks does not match NEXT_PUBLIC_MY_DESKS (${on ? 'on' : 'off'}):\n  ` + wrong.join('\n  '))
  process.exit(1)
}
console.log(`My desks matches the switch (${on ? 'on' : 'off'}): ${pages.length} page checks and the desk feed's status.`)
