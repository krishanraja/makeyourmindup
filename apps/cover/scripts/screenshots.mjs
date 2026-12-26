// Pictures of the site to look at, from a running copy of it.
//
//   npm run shots -- [address] [folder]                every screen of the home page and everything that opens over it
//   npm run shots -- [address] [folder] --discovery    the pages beside the edition, whole, on a phone and a desk
//   npm run shots -- [address] [folder] --dark         either set in the dark theme (light is the default here)
//
// The address is http://localhost:3100 and the folder .shots unless given. A desk is 1440 by 900 and a phone 390 by 844,
// the two sizes of the pictures Krish approved on 25 Dec 2026, so a shot can be laid beside its picture.
import { chromium } from 'playwright-core'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'

const given = process.argv.slice(2).filter((a) => !a.startsWith('--'))
const url = given[0] || 'http://localhost:3100'
const out = given[1] || '.shots'
const theme = process.argv.includes('--dark') ? 'dark' : 'light'
await mkdir(out, { recursive: true })
const browser = process.env.CHROME_CDP_URL
  ? await chromium.connectOverCDP(process.env.CHROME_CDP_URL)
  : await chromium.launch({ executablePath: process.env.CHROME_PATH })

async function pageAt(width, height) {
  const phone = width <= 760
  const context = await browser.newContext({ viewport: { width, height }, isMobile: phone, hasTouch: phone, reducedMotion: 'reduce' })
  await context.addInitScript((t) => { localStorage.removeItem('mymu-desk'); localStorage.setItem('mymu-theme', t) }, theme)
  return context.newPage()
}
/** Every picture on the page is in and the faces have loaded, so no shot catches a gap. */
async function settle(page) {
  await page.evaluate(async () => {
    for (const img of document.images) img.loading = 'eager'
    await Promise.all([...document.images].filter((img) => img.getClientRects().length).map((img) => img.decode().catch(() => {})))
    await document.fonts.ready
  })
  await page.waitForTimeout(500)
}

async function discoveryShots() {
  for (const [width, height] of [[390, 844], [1440, 900]]) {
    const page = await pageAt(width, height)
    await page.goto(url)
    const paths = await page.locator('.calm-desktop nav.edition-links a').evaluateAll(links => links.map(a => a.pathname))
    if (paths.length !== 9 || !paths.some(path => path.startsWith('/edition/'))) {
      throw Error('A published edition and all nine discovery links are required')
    }
    for (const path of ['/', ...paths, '/creative-24', '/members', '/terms', '/privacy', '/subscribe', '/no-such-page']) {
      const res = await page.goto(new URL(path, url).href)
      if (!res?.ok() && path !== '/no-such-page') throw Error('Could not render ' + path)
      await settle(page)
      const name = path.slice(1).replaceAll('/', '-') || 'home'
      await page.screenshot({ path: join(out, name + '-' + width + '.png'), fullPage: true })
    }
    await page.context().close()
  }
}

async function homeShots(name, width, height) {
  const page = await pageAt(width, height)
  const shot = async (file) => { await page.waitForTimeout(600); await page.screenshot({ path: join(out, name + '-' + file + '.png') }) }
  const close = async () => { await page.keyboard.press('Escape'); await page.waitForTimeout(500) }
  await page.goto(url)
  await page.locator(name === 'phone' ? '.k-tcard' : '.c-story').first().waitFor()
  // The All stories button replaces its plain link once the page's scripts have attached.
  await page.locator('.calm-desktop .c-more button.c-feed').waitFor({ state: 'attached' })
  await settle(page)
  const total = await page.evaluate(() => document.documentElement.scrollHeight)
  for (let i = 0; i * height < total; i++) {
    await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), i * height)
    await shot('home-' + String(i).padStart(2, '0'))
  }
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
  if (name === 'phone') {
    await page.locator('.k-row[data-story]').first().click()
    await page.locator('.k-card.on .k-card-h').waitFor()
    await shot('story-card')
    await close()
    await page.locator('.k-round').click()
    await page.locator('.k-menu.on').waitFor()
    await shot('menu')
    await close()
    await page.locator('.k-fab').click()
    await page.locator('.k-top.on input[type=email]').waitFor()
    await shot('brain-food')
    await close()
    await page.locator('.k-glance').click()
    await page.locator('.g-panel.on').waitFor()
    await shot('overview')
  } else {
    await page.locator('.c-sub').click()
    await page.locator('.bf-sheet input[type=email]').waitFor()
    await shot('brain-food')
    await close()
    await page.locator('.c-glance').click()
    await page.locator('.g-panel.on').waitFor()
    await shot('overview')
    await close()
    await page.locator('.c-feed').click()
    await page.locator('.flist').waitFor()
    await settle(page)
    await shot('all-stories')
  }
  await page.context().close()
}

try {
  if (process.argv.includes('--discovery')) await discoveryShots()
  else {
    await homeShots('desk', 1440, 900)
    await homeShots('phone', 390, 844)
  }
} finally {
  await browser.close()
}
