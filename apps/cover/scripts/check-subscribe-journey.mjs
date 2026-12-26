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
    const form = page.locator(width > 760 ? '.bf-sheet form.bf-form' : '.k-top form.bf-form').first()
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
    if (width > 760) await page.locator('.c-done').getByRole('button', { name: 'Resume sign-up', exact: true }).click()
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

  // The email box on the first screen: seen on arrival, a refusal, then one accepted request under its own name. On a
  // desktop, moving from the field to the button must move nothing.
  for (const [width, height] of [[320, 568], [390, 844], [1280, 640], [1440, 900]]) {
    const page = await browser.newPage({ viewport: { width, height }, serviceWorkers: 'block' })
    const sent = []
    await page.route('**/*', async route => {
      const request = route.request()
      const url = new URL(request.url())
      if (url.origin === origin && url.pathname === '/api/subscribe') {
        sent.push(request.postDataJSON())
        return sent.length === 1
          ? route.fulfill({ status: 400, json: { ok: false, reason: 'email' } })
          : route.fulfill({ json: { ok: true } })
      }
      return url.origin === origin && request.method() === 'GET' && !url.pathname.startsWith('/api/') ? route.continue() : route.abort()
    })
    await page.goto(origin + '/', { waitUntil: 'load', timeout: 90000 })
    const box = page.locator('.bf-first:visible')
    assert.equal(await box.count(), 1)
    const inside = async () => {
      const top = await page.locator(width > 760 ? '.c-head' : '.k-bar').boundingBox()
      const area = await page.locator(width > 760 ? '.op-intro' : '.bf-first:visible').boundingBox()
      return area.y >= top.y + top.height - 1 && area.y + area.height <= height + 1
    }
    const email = box.getByRole('textbox', { name: 'Your email' })
    await email.fill('test@example.invalid')
    assert.ok(await inside(), width + 'px: the email box must be whole on arrival')
    const before = await box.boundingBox()
    await page.keyboard.press('Tab')
    assert.equal(await page.evaluate(() => document.activeElement?.textContent), 'Subscribe')
    // The scroll-driven opening once turned into its still form on Tab; in the News Bill look nothing there moves at all.
    assert.deepEqual(await box.boundingBox(), before, 'Tab inside the box rearranged the screen')
    await page.keyboard.press('Enter')
    await box.locator('[aria-invalid=true]').waitFor()
    await page.waitForFunction(() => document.activeElement?.matches('.bf-first input'))
    assert.ok(await inside(), width + 'px: the refusal must be readable without scrolling')
    await page.keyboard.press('Enter')
    await box.locator('.bf-done[role=status]').waitFor()
    await page.waitForFunction(() => document.activeElement?.matches('.bf-first .bf-done'))
    assert.deepEqual(sent.map(body => body.surface), ['site-first', 'site-first'])
    assert.equal(await page.evaluate(() => scrollY), 0, 'Signing up moved the page')
    assert.equal(await box.locator('.bf-first-l').count(), 0, 'The offer is still shown to someone who took it')
    assert.equal(await page.locator('.k-fab:visible').count(), 0, 'The Brain Food button still asks someone who joined')
    if (process.env.QA_DIR) await page.screenshot({ path: join(process.env.QA_DIR, 'joined-' + width + '.png') })
    console.log(JSON.stringify({ width, height, firstScreen: 'refusal then success', surface: sent[1].surface }))
    await page.close()
  }

  // Typed before the scripts arrive, an address stays in the field. With scripts off, the browser posts it to /subscribe.
  {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' })
    const held = []
    let holding = true
    await page.route('**/*', route => {
      const url = new URL(route.request().url())
      if (url.origin !== origin || url.pathname.startsWith('/api/')) return route.abort()
      if (holding && url.pathname.endsWith('.js')) return void held.push(route)
      return route.continue()
    })
    await page.goto(origin + '/', { waitUntil: 'commit' })
    const email = page.locator('.bf-first:visible input[type=email]')
    await email.fill('early@example.invalid')
    holding = false
    await Promise.all(held.map(route => route.continue()))
    await page.waitForFunction(() => !document.querySelector('.bf-provider'))
    assert.equal(await email.inputValue(), 'early@example.invalid', 'Loading the page wiped a typed address')
    await page.close()

    const plain = await browser.newPage({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false, serviceWorkers: 'block' })
    const posts = []
    await plain.route('**/*', route => {
      const request = route.request()
      const url = new URL(request.url())
      if (url.origin !== origin) return route.abort()
      if (request.method() !== 'POST') return route.continue()
      posts.push([url.pathname + url.search, Object.fromEntries(new URLSearchParams(request.postData()))])
      return route.fulfill({ status: 303, headers: { location: '/subscribe?check-inbox' } })
    })
    await plain.goto(origin + '/')
    await plain.locator('.bf-first:visible input[type=email]').fill('test@example.invalid')
    await plain.locator('.bf-first:visible button').click()
    await plain.getByRole('heading', { name: 'Check your inbox' }).waitFor()
    assert.deepEqual(posts, [['/subscribe', { url: 'https://www.makeyourmindup.ai', email: 'test@example.invalid' }]])
    console.log(JSON.stringify({ firstScreen: 'typed early, then scripts off', posts: posts.length }))
    await plain.close()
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
