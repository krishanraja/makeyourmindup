// Every way to subscribe on a running local cover leads to Substack with this page's public tags, and nothing of Substack's
// is asked for before the press. While `box.on` in content/site.json is true a press opens Substack's own form in the
// link's place; otherwise, and always with scripts off, it goes to Substack's own page. Substack is a stand-in here: nothing
// leaves this computer and no sign-up is made. scripts/check-signup-box.mjs reads the real form.
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { readFileSync } from 'node:fs'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'

const origin = new URL(process.argv[2] || 'http://localhost:3100').origin
assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(new URL(origin).hostname), 'Local test server required')
const AWAY = 'https://home.makeyourmindup.ai/subscribe', BOX = 'https://home.makeyourmindup.ai/embed'
const TAGS = 'utm_source=ig&utm_campaign=qa'
const boxed = JSON.parse(readFileSync(new URL('../content/site.json', import.meta.url), 'utf8')).brainFood.box.on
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
/** Pressed, the link gives way to Substack's form, the keyboard goes into it, and the way to Substack's page stays. */
const opens = async (page, link, went) => {
  const before = went.length
  assert.equal(await page.locator('iframe').count(), 0, 'Substack is asked for before a press')
  await link.click()
  if (!boxed) { await page.waitForURL(AWAY + '**'); return }
  const frame = page.locator('.ss iframe:visible')
  await frame.waitFor()
  await page.waitForFunction(() => document.activeElement?.tagName === 'IFRAME')
  assert.equal(await frame.getAttribute('src'), BOX + '?' + TAGS)
  assert.equal(await page.locator('.ss[data-open] a[target=_blank]').first().getAttribute('href'), AWAY + '?' + TAGS)
  const strip = await page.locator('.ss-box:visible').boundingBox()
  assert.ok(strip.width >= 272 && strip.height >= 116, `The box is too small for the form: ${strip.width} by ${strip.height}`)
  // Measured at 300px on the live embed. Check the taller version even
  // when Substack happens to serve the shorter version during the daily read.
  const bounds = await frame.evaluate(el => {
    const strip = el.parentElement
    const offset = strip.getBoundingClientRect().top + strip.clientTop - el.getBoundingClientRect().top
    return { from: offset, to: offset + strip.clientHeight }
  })
  assert.ok(bounds.from <= 181 && bounds.to >= 306, 'The taller email row or its terms are clipped: ' + JSON.stringify(bounds))
  assert.deepEqual(went.slice(before), ['GET ' + BOX + '?' + TAGS])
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
      await page.goto(origin + '/?view=list&from=ig&src=qa&' + TAGS, { waitUntil: 'load', timeout: 90000 })
      await ready(selector)
      await honest(page)
      const link = page.locator(selector + ':visible')
      assert.equal(await link.count(), 1)
      if (name === 'first') {
        const box = await page.locator('.bf-first:visible').boundingBox()
        assert.ok(box.y >= 0 && box.y + box.height <= height, width + 'px: the Brain Food block must be whole on arrival')
        await shot(page, 'first-' + width)
      }
      await opens(page, link, went)
      if (boxed) await shot(page, name + '-open-' + width)
    }
    // The sheet a tagged link opens on its own.
    await page.goto(origin + '/?view=list&subscribe&from=ig&src=qa&' + TAGS, { waitUntil: 'load' })
    const sheet = width > 760 ? '.bf-sheet' : '.k-top.on'
    await ready(sheet + ' .bf-go')
    await honest(page)
    await shot(page, 'sheet-' + width)
    await page.keyboard.press('Escape')
    await page.locator(sheet).waitFor({ state: 'hidden' })
    assert.ok(!page.url().includes('subscribe'), 'Closing the sheet leaves its address behind')
    await page.locator(width > 760 ? '.c-sub' : '.k-fab').click()
    await ready(sheet + ' .bf-go')
    await opens(page, page.locator(sheet + ' .bf-go'), went)
    if (boxed) await shot(page, 'sheet-open-' + width)
    assert.deepEqual(went, Array(3).fill('GET ' + (boxed ? BOX : AWAY) + '?' + TAGS))
    assert.deepEqual(errors, [])
    console.log(JSON.stringify({ width, height, [boxed ? 'openedTheBox' : 'wentToSubstack']: went.length }))
    await page.close()
  }

  // Also verify the new default magazine with the same external form contract.
  for (const [width, height] of [[320,568],[390,844]]) {
    const { page, went, errors } = await open({ viewport: { width, height }, isMobile: true, hasTouch: true })
    for (const direct of [true,false]) {
      await page.goto(origin + '/?' + (direct?'subscribe&':'') + 'from=ig&src=qa&' + TAGS)
      await page.waitForSelector('.mz-root[data-ready]')
      if (!direct) {
        await page.locator('[data-action=food]').click()
        await page.locator('[data-action=subscribe]').click()
      }
      const link = page.locator('.mz-panel[open] .bf-go')
      await page.waitForFunction(href => document.querySelector('.mz-panel[open] .bf-go')?.href===href, AWAY + '?' + TAGS)
      await honest(page)
      await opens(page,link,went)
      if (boxed) {
        await page.keyboard.press('Escape')
        await page.locator('.mz-panel').waitFor({ state: 'hidden' })
        assert.ok(!page.url().includes('subscribe'))
      }
    }
    assert.equal(went.length,2)
    assert.deepEqual(errors,[])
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
