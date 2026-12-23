// Exercise a running local cover without contacting Substack or counting a reader.
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'

const origin = new URL(process.argv[2] || 'http://localhost:3100').origin
assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(new URL(origin).hostname), 'Local test server required')
const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM || '/usr/bin/chromium' })
try {
  for (const [width, height] of [[390, 844], [1440, 900]]) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce', serviceWorkers: 'block' })
    let attempts = 0
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.route('**/*', async route => {
      const request = route.request()
      const url = new URL(request.url())
      if (url.origin !== origin) return route.abort()
      if (url.pathname === '/api/subscribe' && request.method() === 'POST') {
        const body = request.postDataJSON()
        attempts++
        if (request.headers().referer || body.url.includes('example.invalid')) errors.push('Private location exposed')
        if (body.email !== 'test@example.invalid' || new URL(body.url).searchParams.get('src') !== 'qa') {
          errors.push('The form lost the email or attribution tag')
        }
        return attempts === 1
          ? route.fulfill({ status: 400, json: { ok: false, reason: 'email' } })
          : route.fulfill({ json: { ok: true } })
      }
      return request.method() === 'GET' && !url.pathname.startsWith('/api/') ? route.continue() : route.abort()
    })
    await page.goto(origin + '/?subscribe&from=mm&src=qa', { waitUntil: 'domcontentloaded', timeout: 90000 })
    const form = page.locator(width > 760 ? '.bf-sheet form.bf-form' : 'form.bf-form:visible').first()
    const email = form.getByRole('textbox', { name: 'Your email' })
    await email.fill('test@example.invalid')
    // Exercise the narrow interval between reading the mock reply and
    // rendering it. A second activation here must never cause another POST.
    if (width > 760) await page.evaluate(() => {
      const original = window.fetch.bind(window)
      window.fetch = async (url, init) => {
        const response = await original(url, init)
        if (url !== '/api/subscribe') return response
        const parse = response.json.bind(response)
        response.json = () => parse().then(data => {
          const repeat = () => document.querySelector('.bf-sheet form')?.requestSubmit()
          queueMicrotask(() => queueMicrotask(() => queueMicrotask(repeat)))
          return data
        })
        return response
      }
    })
    const send = form.getByRole('button', { name: 'Subscribe' })
    await send.click()
    await form.locator('[aria-invalid=true]').waitFor()
    assert.equal(attempts, 1)
    assert.equal(await email.inputValue(), 'test@example.invalid')
    if (process.env.QA_DIR) {
      await mkdir(process.env.QA_DIR, { recursive: true })
      await page.screenshot({ path: join(process.env.QA_DIR, 'retry-' + width + '.png') })
    }
    await page.keyboard.press('Escape')
    await form.waitFor({ state: 'hidden' })
    const exposed = await page.evaluate(() =>
      [...document.querySelectorAll('input')].some(input => input.value.includes('@')) ||
      [location.href, document.cookie, JSON.stringify(localStorage), JSON.stringify(sessionStorage)]
        .some(value => value.includes('example.invalid')))
    assert.equal(exposed, false, 'Dismissed draft exposed or stored')
    if (width > 760) await page.getByRole('button', { name: 'Resume sign-up', exact: true }).click()
    else await page.locator('.k-fab').click()
    await form.waitFor()
    assert.equal(await email.inputValue(), 'test@example.invalid')
    await email.focus()
    await page.keyboard.press('Enter')
    await page.keyboard.press('Enter')
    await page.locator('[role=dialog]:visible .bf-done[role=status]').waitFor()
    await page.getByRole('button', { name: 'Keep reading', exact: true }).click()
    await page.waitForFunction(selector => document.activeElement?.matches(selector),
      width > 760 ? '.c-done .bf-done' : '.k-fab')
    assert.equal(attempts, 2)
    assert.deepEqual(errors, [])
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
    console.log(JSON.stringify({ width, height, attempts, mockedSubscription: 'refusal then success', horizontalOverflow: false }))
    await page.close()
  }
} finally {
  await browser.close()
}
