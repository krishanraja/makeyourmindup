// Run on the same Next build and the same frozen edition as the other reader checks.
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const site = new URL(process.argv[2] || 'http://localhost:3100').origin
assert.ok(['localhost', '127.0.0.1'].includes(new URL(site).hostname))
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, args:['--enable-unsafe-swiftshader'] })
const failures = []
try {
  const page = await browser.newPage({ viewport:{width:390,height:844}, isMobile:true, hasTouch:true, reducedMotion:'reduce' })
  page.on('pageerror',e=>failures.push(e.message))
  // No remote photos or newsletter requests needed to read an issue.
  await page.route('**/*',route=>new URL(route.request().url()).origin===site?route.continue():route.abort())
  await page.goto(site)
  await page.waitForSelector('.mz-root[data-ready]')
  const book = page.locator('[data-print=reader]')
  const action = name => page.locator('[data-action="'+name+'"]')
  const turn = async key => {
    await page.keyboard.press(key)
    await page.waitForFunction(()=>document.querySelector('[data-print=reader]')?.dataset.state==='rest')
  }
  const cdp=await page.context().newCDPSession(page)
  const swipe=async(points,cancel=false)=>{
    for(const [i,[x,y]] of points.entries()){
      await cdp.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{x,y}]})
      await page.waitForTimeout(35)
    }
    await cdp.send('Input.dispatchTouchEvent',{type:cancel?'touchCancel':'touchEnd',touchPoints:[]})
    await page.waitForFunction(()=>document.querySelector('[data-print=reader]')?.dataset.state==='rest')
  }
  await swipe([[280,650],[269,400],[263,211]])
  assert.equal(await book.getAttribute('data-page'),'1')
  await swipe([[325,530],[180,500],[68,485]])
  assert.equal(await book.getAttribute('data-section'),'1')
  await action('save').focus()
  await page.keyboard.press('Enter')
  await page.waitForSelector('[data-action=save][aria-pressed=true]')
  assert.ok(await action('save').evaluate(el=>document.activeElement===el),'keyboard focus stays on Save')
  await turn('End')
  assert.equal(await book.getAttribute('data-section'),'6')
  assert.equal(await page.locator('a[href="/saved"]').count(),1)
  assert.equal(await page.locator('a[href*="ctrl-start"]').count(),0)
  await turn('Home')
  await action('menu').click()
  const more=page.getByRole('button',{name:'More stories',exact:true})
  if(process.env.FROZEN || await more.count()){
    await more.click()
    await page.waitForSelector('.mz-root[data-ready]')
    await page.locator('[data-print=copy]').getByText(/Part 2 of/).waitFor({state:'attached'})
    await turn('ArrowRight')
    assert.ok(await book.getAttribute('data-story'))
    assert.equal(await action('save').getAttribute('aria-pressed'),'false')
    await action('menu').click()
    await page.getByRole('button',{name:'Earlier stories'}).click()
    await page.waitForSelector('.mz-root[data-ready]')
    await action('menu').click()
  }
  await page.locator('.mz-panel select').selectOption('gaming')
  await page.waitForFunction(()=>localStorage.getItem('mymu-desk')==='gaming')
  await page.waitForTimeout(350)
  let total=0
  for (const [width,height] of [[320,420],[320,568],[390,664],[390,844],[430,932],[568,320],[844,390]]) {
    await page.setViewportSize({width,height})
    for (const scale of [100,130,200]) {
      await page.evaluate(s=>document.documentElement.style.fontSize=s+'%',scale)
      await page.waitForTimeout(130)
      await turn('Home')
      const count=Number(await book.getAttribute('data-count'))
      assert.ok(count>=4)
      for(let i=1;i<=count;i++) {
        const errors=await book.evaluate((el,n)=>{
          const checks=[],w=innerWidth,h=innerHeight
          if(+el.dataset.page!==n||!el.dataset.art)checks.push('missing art or page')
          if(scrollX || scrollY || document.documentElement.scrollHeight>h+1 || document.documentElement.scrollWidth>w+1) checks.push('document scroll')
          const boxes=[...el.querySelectorAll('[data-action]')].map(item=>item.getBoundingClientRect())
          for (const [j,b] of boxes.entries()) {
            if (b.width<43.9||b.height<43.9||b.left<-.5||b.right>w+.5||b.top<-.5||b.bottom>h+.5)checks.push(['bounds',j,b.toJSON()])
            if (boxes.slice(0,j).some(a=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>.5&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>.5))checks.push(['overlap',j])
          }
          return checks
        },i)
        if(errors.length)failures.push({width,height,scale,i,errors})
        total++
        if(i<count)await turn('ArrowRight')
      }
    }
  }
  await page.setViewportSize({width:390,height:844})
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.waitForTimeout(250)
  await turn('Home')
  await action('motion').click()
  await swipe([[340,632],[210,609],[82,570]],true)
  assert.equal(await book.getAttribute('data-page'),'1')
  await swipe([[340,632],[210,609],[82,570]])
  assert.equal(await book.getAttribute('data-section'),'1')
  await swipe([[33,547],[161,555],[302,601]])
  assert.equal(await book.getAttribute('data-page'),'1')
  await page.setViewportSize({width:1280,height:900})
  await page.waitForSelector('.calm-desktop .c-open')
  assert.equal(await book.count(),0)
  assert.deepEqual(failures.slice(0,6),[])
  console.log(total,'printed pages checked. Touch, rotation, save, keyboard, contents and desktop passed.')
} finally { await browser.close() }
