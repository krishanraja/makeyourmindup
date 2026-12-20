// Exercise a running local cover without contacting Substack or counting a reader.
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'

const origin = 'http://localhost:3100'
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
    const send = form.getByRole('button', { name: 'Subscribe' })
    await send.click()
    await form.locator('[aria-invalid=true]').waitFor()
    assert.equal(attempts, 1)
    if (process.env.QA_DIR) {
      await mkdir(process.env.QA_DIR, { recursive: true })
      await page.screenshot({ path: join(process.env.QA_DIR, 'retry-' + width + '.png') })
    }
    await send.click()
    await page.locator('.bf-done[role=status]:visible').first().waitFor()
    assert.equal(attempts, 2)
    assert.deepEqual(errors, [])
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
    console.log(JSON.stringify({ width, height, attempts, mockedSubscription: 'refusal then success', horizontalOverflow: false }))
    await page.close()
  }
} finally {
  await browser.close()
}
