// Every way to subscribe on a running local cover leads to Substack's own page. No address is asked for, nothing leaves
// this computer and no sign-up is made.
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'

const origin = new URL(process.argv[2] || 'http://localhost:3100').origin
assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(new URL(origin).hostname), 'Local test server required')
const AWAY = 'https://home.makeyourmindup.ai/subscribe'
const TAGS = 'utm_source=ig&utm_campaign=qa'
const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM || '/usr/bin/chromium' })
const shot = async (page, name) => {
  if (!process.env.QA_DIR) return
  await mkdir(process.env.QA_DIR, { recursive: true })
  await page.screenshot({ path: join(process.env.QA_DIR, name + '.png') })
}
/** A page that may only read this server. A move to Substack is answered here, and its address kept. */
async function open(options) {
  const page = await browser.newPage({ serviceWorkers: 'block', reducedMotion: 'reduce', ...options })
  const went = [], errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.route('**/*', route => {
    const request = route.request(), url = new URL(request.url())
    if (request.isNavigationRequest() && url.origin === new URL(AWAY).origin) {
      went.push(request.method() + ' ' + url.href)
      return route.fulfill({ contentType: 'text/html', body: '<h1>Substack</h1>' })
    }
    if (request.method() !== 'GET') errors.push('The page posted to ' + url.pathname)
    return url.origin === origin && request.method() === 'GET' && !url.pathname.startsWith('/api/') ? route.continue() : route.abort()
  })
  return { page, went, errors }
}
const honest = async page => {
  assert.equal(await page.locator('input[type=email]').count(), 0, 'The site asks for an address')
  assert.doesNotMatch(await page.locator('body').innerText(), /you.re in\b|check your inbox/i, 'A reader is told they have joined')
}

try {
  for (const [width, height] of [[320, 568], [390, 844], [1280, 800], [1440, 900]]) {
    const { page, went, errors } = await open({ viewport: { width, height } })
    const ready = selector => page.waitForFunction(([s, href]) => [...document.querySelectorAll(s)].some(a => a.checkVisibility() && a.href === href), [selector, AWAY + '?' + TAGS])
    // The first screen, whole on arrival, then the closing block.
    for (const [name, selector] of [['first', '.bf-first .bf-go'], ['end', width > 760 ? '.c-done .bf-go' : '.k-done .bf-go']]) {
      await page.goto(origin + '/?from=ig&src=qa&' + TAGS, { waitUntil: 'load', timeout: 90000 })
      await ready(selector)
      await honest(page)
      const link = page.locator(selector + ':visible')
      assert.equal(await link.count(), 1)
      if (name === 'first') {
        const box = await page.locator('.bf-first:visible').boundingBox()
        assert.ok(box.y >= 0 && box.y + box.height <= height, width + 'px: the Brain Food block must be whole on arrival')
        await shot(page, 'first-' + width)
      }
      await link.click()
      await page.waitForURL(AWAY + '**')
    }
    // The sheet a tagged link opens on its own.
    await page.goto(origin + '/?subscribe&from=ig&src=qa&' + TAGS, { waitUntil: 'load' })
    const sheet = width > 760 ? '.bf-sheet' : '.k-top.on'
    await ready(sheet + ' .bf-go')
    await honest(page)
    await shot(page, 'sheet-' + width)
    await page.keyboard.press('Escape')
    await page.locator(sheet).waitFor({ state: 'hidden' })
    assert.ok(!page.url().includes('subscribe'), 'Closing the sheet leaves its address behind')
    await page.locator(width > 760 ? '.c-sub' : '.k-fab').click()
    await ready(sheet + ' .bf-go')
    await page.locator(sheet + ' .bf-go').click()
    await page.waitForURL(AWAY + '**')
    assert.deepEqual(went, Array(3).fill('GET ' + AWAY + '?' + TAGS))
    assert.deepEqual(errors, [])
    console.log(JSON.stringify({ width, height, wentToSubstack: went.length }))
    await page.close()
  }

  // With scripts off, the first screen and the plain page behind the Instagram link still lead there.
  for (const [path, selector, wanted] of [
    ['/', '.bf-first:visible .bf-go', AWAY],
    ['/subscribe', '.go', AWAY],
    ['/go/subscribe?from=ig&src=bio', '.go', AWAY + '?utm_source=ig&utm_medium=bio&utm_campaign=go-subscribe'],
  ]) for (const [width, height] of [[360, 658], [1280, 800]]) {
    const { page, went, errors } = await open({ viewport: { width, height }, javaScriptEnabled: false, userAgent: 'Headless local signup check' })
    const landing = await page.goto(origin + path)
    assert.equal(landing.status(), 200)
    await honest(page)
    const link = page.locator(selector), box = await link.boundingBox()
    assert.ok(box && box.y + box.height <= height, path + ': the way to subscribe must be visible on arrival')
    await shot(page, 'plain' + path.split('?')[0].replaceAll('/', '-') + '-' + width)
    await link.click()
    await page.waitForURL(AWAY + '**')
    const params = url => [...new URL(url.replace('GET ', '')).searchParams].sort().join('&')
    assert.equal(went.length, 1)
    assert.ok(went[0].startsWith('GET ' + AWAY))
    assert.equal(params(went[0]), params(wanted))
    assert.deepEqual(errors, [])
    console.log(JSON.stringify({ path, width, javaScript: false, wentToSubstack: went.length }))
    await page.close()
  }
} finally {
  await browser.close()
}
