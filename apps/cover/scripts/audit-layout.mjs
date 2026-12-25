// Check the reader's layout, including text runs that overflow a narrowing grid.
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

// The headline face's own widths (scripts/anton-widths.py), to find where a line's ink ends inside its text box.
const ANTON = JSON.parse(readFileSync(new URL('../lib/anton-widths.json', import.meta.url), 'utf8'))

const url = process.argv[2] || 'http://localhost:3100'
const browser = process.env.CHROME_CDP_URL
  ? await chromium.connectOverCDP(process.env.CHROME_CDP_URL)
  : await chromium.launch({ executablePath: process.env.CHROME_PATH })
async function pageAt(width, height) {
  const page = process.env.CHROME_CDP_URL ? await browser.contexts()[0].newPage() : await browser.newPage()
  await page.setViewportSize({ width, height })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(() => localStorage.removeItem('mymu-desk'))
  return page
}
const widths = (process.env.WIDTHS || '320,360,390,412,1280').split(',').map(Number)
const scales = (process.env.SCALES || '1,1.3').split(',').map(Number)

async function overflow(page) {
  return page.evaluate(() => {
    const viewport = document.documentElement.clientWidth,
      errors = new Set()
    if (document.documentElement.scrollWidth > viewport) errors.add('document')
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    while (walker.nextNode()) {
      const node = walker.currentNode,
        parent = node.parentElement
      if (!node.textContent.trim() || !parent || parent.closest('script,style,.sr,.skip,.seg,.chips,.movers,svg'))
        continue
      const range = document.createRange()
      range.selectNodeContents(node)
      for (const r of range.getClientRects()) {
        if (r.width && r.height && (r.right > viewport + 1 || r.left < -1))
          errors.add(node.textContent.trim().slice(0, 60))
      }
    }
    const sector = document.querySelector('.seg')
    if (sector && sector.scrollWidth > sector.clientWidth) {
      const start = sector.scrollLeft
      sector.scrollLeft = sector.scrollWidth
      if (sector.lastElementChild.getBoundingClientRect().right > sector.getBoundingClientRect().right + 1)
        errors.add('last desk is outside its scroll control')
      sector.scrollLeft = start
    }
    const strip = document.querySelector('.movers')
    if (strip) {
      const track = strip.firstElementChild
      const close = document.querySelector('.tick-label')
      if (!strip.clientWidth || !close?.getClientRects().length) errors.add('missing ticker or close label')
      if (getComputedStyle(track).animationName !== 'none') errors.add('moving reduced motion ticker')
      if (getComputedStyle(strip).overflowX !== 'auto') errors.add('ticker cannot scroll')
      if (Array.from(track.querySelectorAll('[aria-hidden]')).some(el => el.getClientRects().length))
        errors.add('duplicate visible in static ticker')
      const end = track.querySelector('.tape-group .mv:last-child')
      if (end) {
        strip.scrollLeft = strip.scrollWidth
        if (end.getBoundingClientRect().right > strip.getBoundingClientRect().right + 1)
          errors.add('last constituent unreachable')
        strip.scrollLeft = 0
      }
    }
    return [...errors]
  })
}

// The front page: it renders without scripts, the splash stays hidden for crawlers and repeat visitors, the industry
// choice recuts today's stories, and Brain Food opens the one-step sheet.
// The phone edition (CardsEdition.tsx, up to 760px) in the News Bill look (Ruling, Krish, 2026-12-25: this venture takes
// the look he approved from pictures): today's stories are read on the page itself, so each one's summary, reason,
// question and comments are there with no tap, wherever the desktop page has them; a row on the opening sheet goes to
// its story; every other story opens as a card that says where it is in the run, and Next story walks them; the menu
// recuts the edition by industry; and Brain Food in the header opens the one-step panel. Before 25 Dec today's three
// were the cards, and this check opened the first of them.
async function checkCards(width) {
  const context = await browser.newContext({ viewport: { width, height: 844 }, hasTouch: true, isMobile: true })
  const page = await context.newPage()
  try {
    await page.goto(url)
    await page.evaluate(() => document.fonts.ready)
    await hydrated(page)
    assert.equal(await page.locator('.calm-desktop').isVisible(), false, 'desktop layout hidden on a phone')
    assert.equal(await page.locator('.k-tcard').count() > 0, true, "today's stories are on the page")
    const stories = await page.evaluate(() => {
      const shown = (el) => !!el && el.getClientRects().length > 0 && el.textContent.trim().length > 0
      return [...document.querySelectorAll('.k-tcard')].map((card) => {
        const desk = document.getElementById(card.dataset.story)
        return {
          id: card.dataset.story,
          desk: !!desk?.matches('.calm-desktop .c-story'),
          headline: shown(card.querySelector('h2 .bill-l')),
          summary: shown(card.querySelector('.k-dek')),
          reason: shown(card.querySelector('.k-why')) === !!desk?.querySelector('.c-why'),
          question: shown(card.querySelector('.k-sit p')) === !!desk?.querySelector('.c-q'),
          comments: shown(card.querySelector('.k-vx')) === !!desk?.querySelector('.c-vx'),
        }
      })
    })
    for (const story of stories) {
      for (const part of ['desk', 'headline', 'summary', 'reason', 'question', 'comments'])
        assert.ok(story[part], `${width}px: ${story.id} on the phone page: its ${part} must be there with no tap, as on the desktop page`)
    }
    assert.equal(await page.locator('.k-rows a').count(), stories.length, width + 'px: a row on the opening sheet for each of today\'s stories')
    // The last row goes to its story's sheet, which stops under the header, and leaves the story's own address.
    await page.locator('.k-rows a').last().click()
    await page.waitForFunction(() => {
      const cards = document.querySelectorAll('.k-tcard')
      return Math.abs(cards[cards.length - 1].getBoundingClientRect().top - document.querySelector('.k-bar').getBoundingClientRect().bottom) <= 2
    }, null, { timeout: 5000 })
    assert.equal(await page.evaluate(() => decodeURIComponent(location.hash.slice(1))), stories[stories.length - 1].id, 'a row leaves its story\'s address')
    assert.ok(await page.locator('.k-row[data-story]').count() >= 2, width + 'px: the other stories are rows')
    await page.locator('.k-row[data-story]').first().click()
    await page.locator('.k-card.on .k-card-h').waitFor()
    assert.match(await page.locator('.k-card.on .k-kick').textContent(), /^1 of /, 'first card says 1 of n')
    // In a short window a label can be cut off even when scrollWidth fits.
    const original = page.viewportSize()
    await page.setViewportSize({ width: 320, height: 256 })
    const large = await page.addStyleTag({ content: '.k-card-foot > * { font-size: 32px !important } .k-card-h { font-size: 56px !important }' })
    const readable = await page.locator('.k-card.on').evaluate(card => {
      const line = parseFloat(getComputedStyle(card.querySelector('.k-card-h')).lineHeight)
      const controls = [...card.querySelectorAll('.k-card-foot > *')]
      return card.querySelector('.k-card-body').clientHeight >= line && controls.length === 2 && controls.every(button => {
        const text = document.createRange()
        text.selectNodeContents(button)
        const r = text.getBoundingClientRect(), b = button.getBoundingClientRect()
        return text.getClientRects().length === 1 && r.left - b.left >= 12 && b.right - r.right >= 12 && button.offsetHeight >= 44
      })
    })
    assert.ok(readable, 'at double text size a full line and the whole button labels must fit')
    await large.evaluate(style => style.remove())
    await page.setViewportSize(original)
    await page.locator('.k-card.on .go').click()
    assert.match(await page.locator('.k-card.on .k-kick').textContent(), /^2 of /, 'Next story moves on')
    await page.keyboard.press('Escape')
    await page.locator('.k-round').click()
    await page.locator('.k-menu.on').waitFor()
    await page.locator('.k-menu .k-mrow').nth(1).click()
    assert.equal(await page.locator('.k-chip[aria-pressed="true"]').textContent().then((t) => t.trim() !== 'All industries'), true, 'menu recuts the edition')
    await page.locator('.k-fab').click()
    await page.locator('.k-top.on input[type=email]').waitFor()
    assert.notEqual(await page.evaluate(() => document.activeElement?.type), 'email', 'Brain Food never grabs focus on its own')
    assert.equal(await page.locator('.k-done input[type=email]:visible').count(), 0, 'one address field at a time: the closing sheet\'s steps aside while the panel is open')
    const y = await page.evaluate(() => document.body.style.top)
    await page.keyboard.press('Escape')
    assert.equal(await page.evaluate(() => document.body.style.position), '', 'the page is unpinned on close')
    void y
    await checkBills(page, '.k-root', width + 'px phone')
  } finally {
    await context.close()
  }
}

// The industry picker is in the header, on screen from the first paint, so a check can reach it before the page's
// scripts have attached to it. The All stories button replaces its plain link only once they have (Edition.tsx, ready).
// The retired opener hid the picker until the reader had scrolled, and the wait for that scroll used to cover this.
const hydrated = (page) => page.locator('.calm-desktop .c-more button.c-feed').waitFor({ state: 'attached' })

async function checkFront(width) {
  if (width <= 760) return checkCards(width)
  const context = await browser.newContext({ viewport: { width, height: width === 390 ? 844 : 800 } })
  const page = await context.newPage()
  try {
    await page.goto(url)
    await page.evaluate(() => document.fonts.ready)
    assert.equal(await page.locator('.splash').isVisible(), false, 'splash hidden under automation')
    const first = await page.locator('.c-story h2').first().textContent()
    const lead = (await page.locator('.c-story .c-kicker').first().textContent()) || ''
    await hydrated(page)
    // Choose an industry the lead is not from, so the cut has to change on any day's edition (3 Dec 2026: the lead was a
    // music story, and choosing music rightly kept it).
    const [value, name] = /music/i.test(lead) ? ['gaming', /gaming/i] : ['music', /music/i]
    await page.locator('.c-for select').selectOption(value)
    assert.equal(await page.locator('.c-story .c-kicker').first().textContent().then(t => name.test(t)), true, value + ' cut leads with ' + value)
    assert.notEqual(await page.locator('.c-story h2').first().textContent(), first)
    await page.locator('.c-sub').click()
    await page.locator('.bf-sheet input[type=email]').waitFor()
    assert.equal(await page.locator('.bf-sheet input[type=email]').evaluate(el => el === document.activeElement), true, 'sheet focuses the email field')
    await page.keyboard.press('Escape')
    assert.equal(await page.locator('.bf-sheet').count(), 0, 'Escape closes the sheet')
    await page.locator('.c-feed').click()
    await page.locator('.flist').waitFor()
    await page.goto(new URL('/?splash', url).href)
    assert.equal(await page.locator('.splash').isVisible(), true, '?splash forces the splash')
    await page.locator('.splash .sp-skip').click()
    await page.waitForFunction(() => !document.documentElement.classList.contains('splash-on'), null, { timeout: 5000 })
  } finally {
    await context.close()
  }
  const plain = await browser.newContext({ javaScriptEnabled: false, viewport: { width, height: 844 } })
  try {
    const p = await plain.newPage()
    await p.goto(url)
    // The phone's closing sheet is a .c-done too (it comes first in the page), so the desktop one is asked for by its layout.
    for (const selector of width <= 760 ? ['.k-lock', '.k-intro', '.k-tcard', '.k-row', '.k-fab', '.k-done'] : ['.c-open h1', '.c-story', '.calm-desktop .c-done', '#subscribe']) {
      assert(await p.locator(selector).first().isVisible(), 'Server-rendered ' + selector)
    }
    assert.equal(await p.locator('.splash').isVisible(), false, 'no splash without scripts')
  } finally {
    await plain.close()
  }
}

// Krish's two standing rules for every screen (2 Dec 2026): a button never says more than two words or wraps to a second
// line ("buttons should never have 3 words, they sprawl to two lines on mobile"), and every picture slot shows a picture
// ("Everything must always have imagery even fallbacks").
const PILLS = '.op-go, .op-ghost, .mf-go, .mf-ghost, .k-fab, .k-start, .k-why-us, .k-round, .k-glance, .k-card-foot .ghost, .k-card-foot .go, .c-sub, .c-glance, .sp-sub, .bf-form button, .g-go, .g-more, .g-seg button'
async function checkRules(width) {
  const context = await browser.newContext({ viewport: { width, height: 844 }, hasTouch: width <= 760, isMobile: width <= 760 })
  const page = await context.newPage()
  try {
    await page.goto(url)
    await page.evaluate(() => document.fonts.ready)
    await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)) } scrollTo(0, 0) })
    await page.waitForTimeout(1500)
    const bad = await page.evaluate((sel) => [...document.querySelectorAll(sel)].filter((e) => e.offsetParent).map((e) => {
      const text = (e.innerText || '').trim().replace(/\s+/g, ' ')
      const lh = parseFloat(getComputedStyle(e).lineHeight) || parseFloat(getComputedStyle(e).fontSize) * 1.2
      const lines = Math.round(Math.max(0, e.getBoundingClientRect().height - parseFloat(getComputedStyle(e).paddingTop) - parseFloat(getComputedStyle(e).paddingBottom)) / lh)
      return (text.split(' ').filter(Boolean).length > 2 || (text && e.scrollWidth > e.clientWidth + 1)) ? text : ''
    }).filter(Boolean), PILLS)
    assert.deepEqual(bad, [], width + 'px: buttons over two words or overflowing: ' + bad.join(' | '))
    const empty = await page.evaluate(() => [...document.querySelectorAll('.k-pic, .k-thumb, .k-card-pic, .c-fig, .c-piece, .g-piece')]
      .filter((e) => e.offsetParent && !e.closest('[aria-hidden="true"]'))
      .filter((e) => { const img = e.querySelector('img'); return !img || (img.complete && img.naturalWidth === 0) })
      .map((e) => e.className + ' ' + (e.closest('a, button, article')?.textContent || '').trim().slice(0, 40)))
    assert.deepEqual(empty, [], width + 'px: picture slots with no picture: ' + empty.join(' | '))
  } finally {
    await context.close()
  }
}

// Both themes, every kind of page: no text may blend into what is behind it (a light-mode slip left the shares page's
// method in cream on cream, 2 Dec 2026). Backgrounds that are not plain colours are skipped rather than guessed.
async function checkContrast(theme, width) {
  const context = await browser.newContext({ viewport: { width, height: 900 } })
  await context.addInitScript((t) => localStorage.setItem('mymu-theme', t), theme)
  const page = await context.newPage()
  try {
    for (const path of ['/', '/editions', '/creative-24', '/music', '/why']) {
      await page.goto(new URL(path, url).href)
      await page.waitForTimeout(400)
      const bad = await page.evaluate(() => {
        const rgb = (s) => (/^rgba?\(/.test(s) ? s.match(/[\d.]+/g).map(Number) : null)
        const lum = ([r, g, b]) => [r, g, b].map((c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4 }).reduce((t, c, i) => t + c * [0.2126, 0.7152, 0.0722][i], 0)
        const bgOf = (el) => {
          for (let e = el; e; e = e.parentElement) {
            const cs = getComputedStyle(e)
            if (cs.backgroundImage !== 'none' && e !== document.documentElement && e !== document.body) return null
            const raw = cs.backgroundColor
            if (raw === 'rgba(0, 0, 0, 0)' || raw === 'transparent') continue
            const c = rgb(raw)
            if (!c) return null
            if (c[3] === undefined || c[3] > 0.9) return c
            return null
          }
          return null
        }
        const out = new Set()
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
        while (walker.nextNode()) {
          const t = walker.currentNode, el = t.parentElement
          if (!t.textContent.trim() || !el || !el.offsetParent || el.closest('[aria-hidden="true"], .sr, .skip, .splash, .k-pic, .c-fig, img')) continue
          const cs = getComputedStyle(el)
          if (cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.1) continue
          const fg = rgb(cs.color), bg = bgOf(el)
          if (!fg || !bg) continue
          const a = fg[3] ?? 1, mix = fg.slice(0, 3).map((c, i) => c * a + bg[i] * (1 - a))
          const l1 = lum(mix), l2 = lum(bg), ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)
          if (ratio < 2.2) out.add('"' + t.textContent.trim().slice(0, 40) + '" ' + ratio.toFixed(2))
        }
        return [...out]
      })
      assert.deepEqual(bad, [], theme + ' ' + width + 'px ' + path + ': text that disappears into its background: ' + bad.join(' | '))
    }
  } finally {
    await context.close()
  }
}

// Every headline set by the headline setter (components/Bill.tsx) under `root`: no line runs past its measure or the
// window, or sits on the line under it, and the page's question runs from one edge of the measure to the other on
// every line.
async function checkBills(page, root, where) {
  const width = page.viewportSize().width
  const bills = await page.evaluate(([face, root]) => [...document.querySelectorAll(root + ' .bill')].filter((b) => b.offsetParent).map((bill) => {
    const box = bill.getBoundingClientRect()
    const plain = (ch) => { const base = ch.normalize('NFD')[0]; return base && base.charCodeAt(0) < 128 ? base : ch }
    return {
      opening: !!bill.closest('.c-open h1, .k-intro h1'), left: box.left, right: box.right,
      lines: [...bill.querySelectorAll('.bill-l')].map((line) => {
        const range = document.createRange()
        range.selectNodeContents(line)
        // Inside its padding the line's own box is one capital tall, so two that touch are two lines of capitals that touch.
        const r = range.getBoundingClientRect(), row = line.getBoundingClientRect(), size = parseFloat(getComputedStyle(line).fontSize)
        const room = parseFloat(getComputedStyle(line).paddingTop)
        const chars = [...line.textContent.toUpperCase()], first = chars[0], last = chars[chars.length - 1]
        // The text box includes the blank each end letter carries; the ink is what a reader sees.
        return { text: line.textContent, top: row.top + room, bottom: row.bottom - room, boxRight: r.right, family: getComputedStyle(line).fontFamily,
          inkLeft: r.left + (face.lsb[first] ?? face.lsb[plain(first)] ?? 0) * size, inkRight: r.right - (face.rsb[last] ?? face.rsb[plain(last)] ?? 0) * size }
      }),
    }
  }), [ANTON, root])
  assert.ok(bills.some((b) => b.opening), where + ': the opening question is set by the headline setter')
  for (const bill of bills) {
    bill.lines.forEach((line, i) => {
      assert.ok(line.inkRight <= bill.right + 2, `${where}: "${line.text}" runs ${Math.round(line.inkRight - bill.right)}px past its measure`)
      assert.ok(line.inkLeft >= bill.left - 2, `${where}: "${line.text}" starts ${Math.round(bill.left - line.inkLeft)}px before its measure`)
      assert.ok(line.boxRight <= width + 1, `${where}: "${line.text}" runs past the window`)
      if (i) assert.ok(line.top >= bill.lines[i - 1].bottom + 2, `${where}: "${line.text}" sits on the line above it`)
      if (bill.opening) {
        assert.ok(Math.abs(line.inkRight - bill.right) <= 2, `${where}: "${line.text}" ends ${Math.round(bill.right - line.inkRight)}px short of the measure`)
        assert.ok(Math.abs(line.inkLeft - bill.left) <= 2, `${where}: "${line.text}" starts ${Math.round(line.inkLeft - bill.left)}px inside the measure`)
      }
    })
  }
}

// The desktop opening poster, on every common laptop screen. It replaces the check of the scroll-driven opener's three
// picture cards, which the News Bill look retired (Ruling, Krish, 2026-12-25: this venture takes the look he approved
// from pictures). Every headline passes checkBills; the three story rows are there; no link has a headline lying over
// it; and at 1440 by 900 the whole question and Start reading are on the first screen.
async function checkPoster(width, height) {
  const context = await browser.newContext({ viewport: { width, height } })
  const page = await context.newPage()
  try {
    await page.goto(url)
    await page.evaluate(() => document.fonts.ready)
    await page.waitForSelector('.calm-desktop .c-open h1 .bill-l')
    const where = `${width}x${height}`
    await checkBills(page, '.calm-desktop', where)
    // A headline line's letter slots reach well past its capitals; none may lie over a link beside it (at 1440 wide the
    // question's first line once covered the header's links, so a click on Brain Food did nothing).
    const covered = await page.evaluate(() => [...document.querySelectorAll('.calm-desktop :is(.c-nav > *, .c-home, .op-go, .op-ghost, .op-rows a, .c-story .prov a)')]
      .filter((el) => el.offsetParent).map((el) => {
        el.scrollIntoView({ block: 'center', behavior: 'instant' })
        const r = el.getBoundingClientRect(), points = [[r.left + r.width / 2, r.top + 3], [r.left + r.width / 2, r.top + r.height / 2], [r.left + r.width / 2, r.bottom - 3]]
        const off = points.find(([x, y]) => { const hit = document.elementFromPoint(x, y); return !hit || !(el.contains(hit) || hit.contains(el)) })
        return off ? (el.textContent || el.getAttribute('aria-label') || el.className).trim().slice(0, 40) : ''
      }).filter(Boolean))
    assert.deepEqual(covered, [], where + ': links with something lying over them: ' + covered.join(' | '))
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
    assert.equal(await page.locator('.calm-desktop .c-open .op-rows li a').count(), await page.locator('.calm-desktop .c-story').count(), where + ': a row for each of today\'s stories')
    assert.ok(await page.locator('.calm-desktop .c-open .op-rows li a').count() > 0, where + ': the opening lists today\'s stories')
    if (width === 1440 && height === 900) {
      const [question, start] = await page.evaluate(() => ['.c-open h1', '.c-open .op-go'].map((sel) => document.querySelector('.calm-desktop ' + sel).getBoundingClientRect().bottom))
      assert.ok(question <= height && start <= height, `${where}: the question (${Math.round(question)}px) and Start reading (${Math.round(start)}px) are on the first screen`)
    }
  } finally {
    await context.close()
  }
}

// The phone story card under real touch (3 Dec 2026: "sweeping down a card makes the page scroll randomly" and "each
// content card is also cutting stuff off at the bottom"): a swipe up at the top of a story that has more to read scrolls
// its words (the card never blocks it or stretches), and closing the card puts the page back where it was in one step.
// The card is now opened from a row of the other stories; today's own are read on the page (News Bill look, 25 Dec).
async function checkCardTouch() {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 })
  const page = await context.newPage()
  try {
    const cdp = await context.newCDPSession(page)
    await page.addInitScript(() => {
      window.__moves = []
      document.addEventListener('touchmove', (e) => window.__moves.push(e.defaultPrevented), { passive: true })
    })
    const swipe = async (x, y0, y1) => {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: y0 }] })
      for (let i = 1; i <= 12; i++) {
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y0 + ((y1 - y0) * i) / 12 }] })
        await page.waitForTimeout(20)
      }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    }
    await page.goto(url)
    await page.locator('.k-row[data-story]').first().waitFor()
    await hydrated(page)
    await page.evaluate(() => scrollTo({ top: 700, behavior: 'instant' }))
    const before = await page.evaluate(() => scrollY)
    await page.evaluate(() => document.querySelector('.k-row[data-story]').click())
    await page.waitForTimeout(800)
    const more = await page.evaluate(() => { const b = document.querySelector('.k-card.on .k-card-body'); return b.scrollHeight - b.clientHeight })
    if (more >= 48) {
      await page.evaluate(() => (window.__moves = []))
      await swipe(195, 600, 300)
      await page.waitForTimeout(300)
      assert.equal(await page.evaluate(() => window.__moves.some(Boolean)), false, 'a swipe up at the top of a story is blocked instead of scrolling its words')
    }
    await page.evaluate(() => { const b = document.querySelector('.k-card.on .k-card-body'); if (b) b.scrollTop = 0 })
    await swipe(195, 400, 750)
    // The card slides away for 260ms before it closes; the page is read after that.
    await page.waitForTimeout(450)
    const seen = []
    for (let i = 0; i < 8; i++) { seen.push(await page.evaluate(() => Math.round(scrollY))); await page.waitForTimeout(40) }
    assert.equal(await page.locator('.k-card.on').count(), 0, 'a swipe down from the top of a story closes it')
    assert.deepEqual([...new Set(seen)], [before], `closing a story moves the page (${[...new Set(seen)].join(', ')}, not ${before})`)
  } finally {
    await context.close()
  }
}

let failures = 0
try {
  await checkCardTouch()
  for (const [w, h] of [[1024, 640], [1280, 680], [1440, 760], [1440, 900], [1920, 1080]]) await checkPoster(w, h)
  for (const theme of ['light', 'dark']) for (const width of [390, 1280]) await checkContrast(theme, width)
  for (const width of [390, 1280]) await checkRules(width)
  for (const width of [390, 1280]) await checkFront(width)
  for (const width of widths)
    for (const scale of scales) {
      const page = await pageAt(width, 844)
      await page.goto(url)
      const phone = width <= 760
      await page.locator(phone ? '.k-tcard' : '.c-story').first().waitFor()
      await page.evaluate(async (s) => {
        document.documentElement.style.fontSize = s * 100 + '%'
        await document.fonts.ready
      }, scale)
      async function check(state) {
        await page.evaluate(
          () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
        )
        const issues = await overflow(page)
        if (issues.length) {
          failures++
          console.error(width, scale, state, issues)
        }
      }
      // The fallback edition has no dated page, so the homepage links to one only once an edition is published.
      const editionLink = (await page.locator('.edition-links a[href^="/edition/"]').count())
        ? await page.locator('.edition-links a[href^="/edition/"]').first().getAttribute('href') : null
      const routes = [...(editionLink ? [editionLink] : []), '/music', '/film-tv', '/gaming', '/sport', '/publishing-media', '/art-design', '/creative-24', '/editions', '/why']
      await check('front page')
      if (phone) {
        for (const chip of await page.locator('.k-chip').all()) {
          await chip.click()
          await check('for ' + (await chip.textContent()))
        }
        // One industry on its own can have no story beyond today's, so the card is opened from the whole edition.
        await page.locator('.k-chip').first().click()
        await page.locator('.k-row[data-story]').first().click()
        await check('story card')
        await page.keyboard.press('Escape')
        await page.locator('.k-round').click()
        await check('menu')
        await page.keyboard.press('Escape')
        await page.locator('.k-fab').click()
        await check('subscribe sheet')
        await page.keyboard.press('Escape')
      } else {
        await hydrated(page)
        for (const option of await page.locator('.c-for select option').evaluateAll((els) => els.map((el) => el.value))) {
          await page.locator('.c-for select').selectOption(option)
          await check('for ' + option)
        }
        await page.locator('.c-sub').click()
        await check('subscribe sheet')
        await page.keyboard.press('Escape')
        await page.locator('.c-feed').click()
        await check('full feed')
      }
      for (const route of routes) {
        const response = await page.goto(new URL(route, url).href)
        if (response.status() !== 200) throw Error('Failed to render ' + route)
        await page.evaluate(async (s) => {
          document.documentElement.style.fontSize = s * 100 + '%'
          await document.fonts.ready
        }, scale)
        await check(route)
      }
      await page.close()
      console.log('Checked', width + 'px', scale * 100 + '%')
    }
} finally {
  await browser.close()
}
process.exitCode = failures ? 1 : 0
