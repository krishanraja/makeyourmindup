// Is the road from the day's news to a reader's own Brain still whole? It walks the live, public addresses the three
// systems use to talk to each other and stops with a red mark at the first gap, so a break is found by this check and
// not by a reader. It signs up nobody, saves nothing and needs no key.
//
//   npm run check-connections                              the live site
//   npm run check-connections -- --site http://localhost:3177 --facts http://localhost:4556/facts
//
// .github/workflows/connections.yml runs it every morning. Exits 0 when every link holds and 1 when one does not.
const flag = (name, or) => { const i = process.argv.indexOf('--' + name); return i === -1 ? or : process.argv[i + 1] }
const SITE = flag('site', 'https://www.makeyourmindup.ai').replace(/\/$/, '')
const FACTS = flag('facts', 'https://ctrl.mindmake.co/.well-known/product.json')
const START = 'https://ctrl.mindmake.co/start'
const FEED = flag('feed', 'https://content-engine-flame-nu.vercel.app/api/hub/today')
const PIECES = 'https://content-engine-flame-nu.vercel.app/api/publish/catalogue'

const faults = []
const say = (ok, what, detail = '') => { console.log(`${ok ? 'holds ' : 'BROKEN'}  ${what}${detail ? ': ' + detail : ''}`); if (!ok) faults.push(what) }
/** Three tries, because one slow answer is not a break. */
async function get(url, options = {}) {
  for (let n = 1; ; n++) {
    try {
      const res = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(20_000), ...options })
      if (res.status < 500 || n === 3) return res
    } catch (e) { if (n === 3) throw e }
    await new Promise(r => setTimeout(r, 3000 * n))
  }
}
const json = async url => { const res = await get(url); if (!res.ok) throw new Error(`${res.status} from ${new URL(url).host}`); return res.json() }
const link = async (what, run) => { try { const out = await run(); say(true, what, out?.say); return out } catch (e) { say(false, what, e.message); return null } }
const need = (ok, why) => { if (!ok) throw new Error(why) }

// 1. The day's edition is there and recent.
const feed = await link('The daily edition', async () => {
  const body = await json(FEED), e = body.edition ?? body.snapshot ?? body
  need(e?.edition_date && e.items?.length, 'it has no stories')
  const age = (Date.now() - Date.parse(e.edition_date)) / 864e5
  need(age < 4, `the newest is ${e.edition_date}`)
  return { say: `${e.items.length} stories, ${e.edition_date}`, story: `story:${e.edition_date}/${e.items[0].id}` }
})

// 2. Every kind of save still means something to the site, which is what the Save links in Brain Food and CTRL both read.
const slug = async (path, kind) => {
  const res = await get(SITE + path), found = new RegExp(`href="${path}/([a-z0-9-]+)"`).exec(res.ok ? await res.text() : '')
  need(found, `${path} lists none`)
  return `${kind}:${found[1]}`
}
const picked = await Promise.all([
  link('A company to save', async () => ({ say: '', id: await slug('/companies', 'company') })),
  link('A number to save', async () => {
    // The two picture pages are pages about many numbers, not a number a reader can keep.
    const res = await get(SITE + '/numbers'), all = [...(res.ok ? await res.text() : '').matchAll(/href="\/numbers\/([a-z0-9-]+)"/g)].map(m => m[1]).filter(s => !['ai-headlines', 'ai-tool-prices'].includes(s))
    need(all.length, '/numbers lists none')
    return { say: '', id: `number:${all[0]}` }
  }),
  link('A piece of ours to save', async () => {
    const at = p => Date.parse(p.published_at ?? '') || 0, all = (await json(PIECES)).entries?.filter(p => p.piece_id && p.article_url) ?? []
    need(all.length, 'the catalogue is empty')
    return { say: '', id: `piece:${all.sort((a, b) => at(b) - at(a))[0].piece_id.toLowerCase()}` }
  }),
])
const ids = [feed?.story, ...picked.map(p => p?.id)].filter(Boolean)
await link('What each save stands for', async () => {
  const body = await json(`${SITE}/api/kept?ids=${ids.map(encodeURIComponent).join(',')}`)
  need(body.ok === true && body.version === 1 && Array.isArray(body.items), 'the answer has changed shape')
  need(!body.down?.length, `not answering for ${body.down?.join(', ')}`)
  const missing = ids.filter(id => !body.items.some(i => i.id === id && i.title && /^https:\/\//.test(i.href)))
  need(!missing.length, `nothing for ${missing.join(', ')}`)
  const company = body.items.find(i => i.kind === 'company')
  need(!company || company.stories?.length, 'a company brings no stories')
  return { say: `${body.items.length} of ${ids.length} answered` }
})

// 3. A Save link from the email opens the site.
await link('A Save link in Brain Food', async () => {
  const res = await get(`${SITE}/?save=${encodeURIComponent(ids[0] ?? 'story:2026-12-26/x')}&from=bf&src=edition-check`)
  need(res.status === 200, `it answers ${res.status}`)
})

// 4. CTRL says whether it takes readers, and the site does the same thing as CTRL says.
await link("CTRL's word on whether it takes readers", async () => {
  const readers = (await json(FACTS)).readers
  // Saying nothing is the same as closed, to the site and so to this walk.
  need(!readers || (typeof readers.open === 'boolean' && readers.start === START), 'its facts file has changed shape')
  // A crawler's address, so the walk is never counted as a reader pressing the button.
  const res = await get(`${SITE}/go/ctrl-start?from=mym&src=check&saves=${encodeURIComponent(ids.join(','))}`, { headers: { 'user-agent': 'connections-check bot' } })
  if (!readers?.open) { need(res.status === 404, `CTRL is closed and the site still sends readers (${res.status})`); return { say: (readers ? 'closed' : 'it says nothing yet, which means closed') + ', and the site offers no Brain' } }
  const to = new URL(res.headers.get('location') ?? 'https://nowhere.invalid')
  need(to.href.startsWith(START), `CTRL is open and the site does not send readers (${res.status})`)
  need(ids.every(id => (to.searchParams.get('saves') ?? '').split(',').includes(id)), 'the saves are lost on the way')
  const start = await get(START)
  need(start.status === 200, `CTRL's start page answers ${start.status}`)
  return { say: 'open, and the saves arrive with the reader' }
})

console.log(faults.length ? `\n${faults.length} broken: ${faults.join('; ')}` : '\nEvery link holds.')
process.exitCode = faults.length ? 1 : 0
