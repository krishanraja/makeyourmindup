// Does the sign-up box still show the email row of Substack's own form, and hide what stands above it? The site frames
// Substack's page and shows one strip of it (components/substack-box.css), so a new tagline or a new layout at Substack
// could move the row out of the strip. This opens the live form at nine widths with our own strip over it and measures.
// It types nothing, presses nothing and refuses every request that is not a plain read, so it can sign nobody up.
//
//   npm run check-signup-box      .github/workflows/connections.yml runs it every morning
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { chromium } from 'playwright-core'

const css = readFileSync(new URL('../components/substack-box.css', import.meta.url), 'utf8')
const { substackUrl } = JSON.parse(readFileSync(new URL('../content/config.json', import.meta.url), 'utf8'))
const src = new URL('/embed', substackUrl).href
const server = createServer((q, r) => { r.setHeader('content-type', 'text/html'); r.end(`<!doctype html><style>body{margin:0}${css}</style><div class="ss" style="width:${+new URL(q.url, 'http://x').searchParams.get('w')}px"><div class="ss-box"><div><iframe src="${src}"></iframe></div></div></div>`) }).listen(0)
const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM || '/usr/bin/chromium' })
const faults = []
try {
  const context = await browser.newContext({ viewport: { width: 900, height: 500 } })
  await context.route('**/*', r => r.request().method() === 'GET' ? r.continue() : r.abort())
  for (const w of [272, 280, 284, 300, 320, 335, 353, 354, 390, 544, 760]) {
    const page = await context.newPage()
    await page.goto(`http://localhost:${server.address().port}/?w=${w}`, { waitUntil: 'commit' })
    const strip = await page.locator('.ss-box > div').boundingBox(), top = await page.locator('iframe').boundingBox()
    const form = page.frameLocator('iframe'), email = form.locator('form input[type=email]').first()
    await email.waitFor({ timeout: 45_000 })
    await form.getByText(/^By subscribing/).first().waitFor()
    // Substack's styles and letters arrive after its words, and move the row as they do. Measure once it has stood still.
    await page.frames().find(f => f.url().startsWith(src)).evaluate(async () => {
      await document.fonts.ready
      const row = () => { const b = document.querySelector('form input[type=email]').getBoundingClientRect(); return b.top + ' ' + b.height + ' ' + document.body.innerText.length }
      for (let was = '', still = 0, n = 0; still < 6 && n < 60; n++) { const now = row(); still = now === was ? still + 1 : 0; was = now; await new Promise(r => setTimeout(r, 150)) }
    })
    // Boxes are read inside the frame, so nothing depends on how a browser reports a hidden part.
    const inside = await page.frames().find(f => f.url().startsWith(src)).evaluate(() => {
      const box = e => { const { top, bottom } = e.getBoundingClientRect(); return { top, bottom } }
      const row = document.querySelector('form input[type=email]').closest('form'), terms = [...document.querySelectorAll('body *')].filter(e => /^By subscribing/.test((e.innerText || '').trim())).pop()
      const above = [...document.querySelectorAll('body *')].filter(e => !e.children.length && (e.innerText || '').trim() && !row.contains(e) && e.getBoundingClientRect().bottom <= row.getBoundingClientRect().top + 1)
      return { row: box(row.querySelector('button').parentElement), terms: box(terms), above: Math.max(0, ...above.map(e => box(e).bottom)) }
    })
    const from = strip.y - top.y + 6, to = from + strip.height - 12, say = `${w}px: the strip shows ${Math.round(from)} to ${Math.round(to)}, the row is ${Math.round(inside.row.top)} to ${Math.round(inside.row.bottom)}, the terms end at ${Math.round(inside.terms.bottom)}, the words above end at ${Math.round(inside.above)}`
    const ok = inside.row.top >= from && inside.terms.bottom <= to + 3 && inside.above <= from + 3
    console.log((ok ? 'holds   ' : 'SLIPPED ') + say); if (!ok) faults.push(w)
    await page.close()
  }
} finally { await browser.close(); server.close() }
console.log(faults.length ? `\nThe box no longer fits Substack's form at ${faults.join(', ')} pixels. Measure it again and change components/substack-box.css.` : '\nThe box shows the email row and the terms, and nothing above them, at every width.')
process.exitCode = faults.length ? 1 : 0
