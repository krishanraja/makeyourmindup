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
        if (body.surface !== 'site-sheet') errors.push('The form lost its name')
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

  // The Instagram link should work with every subresource and script disabled.
  // A crawler agent suppresses the server click. Intercept the native form so
  // this check never sends the test address to a live provider or a counter.
  for (const path of ['/go/subscribe?from=ig&src=bio', '/subscribe']) {
    const page = await browser.newPage({
      viewport: { width: 360, height: 658 }, isMobile: true, hasTouch: true,
      javaScriptEnabled: false, userAgent: 'Headless local signup check', serviceWorkers: 'block',
    })
    const posts = []
    await page.route('**/*', async route => {
      const request = route.request()
      const url = new URL(request.url())
      if (url.origin !== origin || !request.isNavigationRequest()) return route.abort()
      if (request.method() === 'POST' && url.pathname === '/subscribe' && !url.search) {
        posts.push(new URLSearchParams(request.postData()))
        return route.fulfill({ status: 303, headers: { location: '/subscribe?check-inbox' } })
      }
      if (request.method() === 'GET' && [path, '/subscribe?check-inbox'].includes(url.pathname + url.search)) {
        return route.continue()
      }
      return route.abort()
    })
    const landing = await page.goto(origin + path)
    assert.equal(landing.status(), 200)
    assert.equal(landing.request().redirectedFrom(), null)
    const email = page.getByRole('textbox', { name: 'Your email' })
    const submit = page.getByRole('button', { name: 'Subscribe free' })
    const bounds = await submit.boundingBox()
    assert.ok(bounds && bounds.y + bounds.height <= 658, 'Signup must be visible on arrival')
    // Reflow both controls when landscape and enlarged text leave no room
    // for a useful email field beside the button.
    await page.setViewportSize({ width: 500, height: 260 })
    await page.evaluate(() => { document.documentElement.style.fontSize = '200%' })
    const enlarged = await email.boundingBox()
    assert.ok(enlarged && enlarged.width >= 250, 'The button squeezed the enlarged email field')
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
    await page.evaluate(() => { document.documentElement.style.fontSize = '' })
    await page.setViewportSize({ width: 360, height: 658 })
    await email.fill('test@example.invalid')
    await Promise.all([page.waitForURL(origin + '/subscribe?check-inbox'), submit.tap()])
    await page.reload()
    await page.getByRole('heading', { name: 'Check your inbox' }).waitFor()
    assert.equal(posts.length, 1)
    assert.equal(posts[0].get('email'), 'test@example.invalid')
    const source = new URL(posts[0].get('url'))
    assert.equal(source.searchParams.get('from'), path.startsWith('/go/') ? 'ig' : null)
    assert.equal(source.searchParams.get('src'), path.startsWith('/go/') ? 'bio' : null)
    assert.equal(source.href.includes('example.invalid'), false)
    console.log(JSON.stringify({ path, javaScript: false, mockedPostsAfterRefresh: posts.length }))
    await page.close()
  }
} finally {
  await browser.close()
}
