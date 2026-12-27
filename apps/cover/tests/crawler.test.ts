// AI crawler visit counts (the ruling of 15 Dec 2026): which crawler asked, reported as counts only, never in a reader's way.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { BOTS, INGEST, botPattern, classifyBot, reportVisit, visit } from '../lib/crawler'
import { config, middleware } from '../middleware'

const AGENTS: [string, string][] = [
  ['Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; OAI-SearchBot/1.3; +https://openai.com/searchbot', 'oai-searchbot'],
  ['Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; ChatGPT-User/1.0; +https://openai.com/bot', 'chatgpt-user'],
  ['Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; GPTBot/1.2; +https://openai.com/gptbot)', 'gptbot'],
  ['Mozilla/5.0 (compatible; Claude-SearchBot/1.0)', 'claude-searchbot'],
  ['Claude-User (claude-code/2.0.0; +https://support.anthropic.com/)', 'claude-user'],
  ['Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; ClaudeBot/1.0; +claudebot@anthropic.com)', 'claudebot'],
  ['Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; Perplexity-User/1.0; +https://perplexity.ai/perplexity-user)', 'perplexity-user'],
  ['Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot)', 'perplexitybot'],
  ['Mozilla/5.0 (Linux; Android 5.0) AppleWebKit/537.36 (KHTML, like Gecko) Mobile Safari/537.36 (compatible; Bytespider; spider-feedback@bytedance.com)', 'bytespider'],
  ['Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_5) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/13.1.1 Safari/605.1.15 (Applebot/0.1; +http://www.apple.com/go/applebot)', 'applebot'],
  ['meta-externalagent/1.1 (+https://developers.facebook.com/docs/sharing/webmasters/crawler)', 'meta-externalagent'],
  ['CCBot/2.0 (https://commoncrawl.org/faq/)', 'ccbot'],
  ['Mozilla/5.0 (compatible; DeepSeekBot/1.0)', 'deepseekbot'],
  ['Mozilla/5.0 (compatible; GrokBot/1.0; +https://x.ai)', 'xai'],
  ['Mozilla/5.0 (compatible; xAI-Crawler/1.0)', 'xai'],
  ['Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; MistralAI-User/1.0; +https://docs.mistral.ai/robots)', 'mistral'],
  ['DuckAssistBot/1.2; (+http://duckduckgo.com/duckassistbot.html)', 'duckassist'],
]
const READERS = [
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
  'Google-Extended',
  'node',
]

test('each crawler in the shared table is named by its slug, ignoring case', () => {
  for (const [ua, slug] of AGENTS) {
    assert.equal(classifyBot(ua), slug, ua)
    assert.equal(classifyBot(ua.toUpperCase()), slug, ua)
    assert.equal(classifyBot(ua.toLowerCase()), slug, ua)
  }
  assert.deepEqual(new Set(AGENTS.map(([, slug]) => slug)), new Set(BOTS.map(([slug]) => slug)))
})

test('the table is checked in order and the first match wins', () => {
  assert.equal(classifyBot('OAI-SearchBot ChatGPT-User GPTBot'), 'oai-searchbot')
  assert.equal(classifyBot('ChatGPT-User GPTBot'), 'chatgpt-user')
  assert.equal(classifyBot('Claude-User ClaudeBot'), 'claude-user')
  assert.equal(classifyBot('Perplexity-User PerplexityBot'), 'perplexity-user')
})

test('a reader, a search engine and Google-Extended are not counted', () => {
  for (const ua of READERS) assert.equal(classifyBot(ua), null, ua)
  assert.equal(classifyBot(null), null)
  assert.equal(classifyBot(''), null)
})

test('a visit carries the host without a port, the path alone, and the slug', () => {
  assert.deepEqual(visit('https://MakeYourMindUp.ai:443/why.md?utm=x&t=1#top', 'gptbot'), { host: 'makeyourmindup.ai', path: '/why.md', bot: 'gptbot' })
  assert.deepEqual(visit('http://localhost:3100/edition/2026-12-15', 'ccbot'), { host: 'localhost', path: '/edition/2026-12-15', bot: 'ccbot' })
  assert.equal(visit('https://makeyourmindup.ai/' + 'a'.repeat(500), 'xai').path.length, 300)
})

test('a crawler visit is posted once with the token; without the token, or for a reader, nothing is sent', async () => {
  const sent: { url: string; init: RequestInit }[] = []
  const send = (async (url: string, init: RequestInit) => { sent.push({ url, init }); return new Response(null, { status: 204 }) }) as unknown as typeof fetch
  const ua = AGENTS[2][0]
  await reportVisit('https://makeyourmindup.ai/why?q=1', ua, {}, send)
  await reportVisit('https://makeyourmindup.ai/why', READERS[0], { token: 't' }, send)
  assert.equal(sent.length, 0)
  await reportVisit('https://makeyourmindup.ai/why?q=1', ua, { token: 't' }, send)
  await reportVisit('https://makeyourmindup.ai/why', ua, { token: 't', endpoint: 'https://ingest.test/visits' }, send)
  assert.deepEqual(sent.map(s => s.url), [INGEST, 'https://ingest.test/visits'])
  assert.equal(sent[0].init.method, 'POST')
  assert.deepEqual(sent[0].init.headers, { authorization: 'Bearer t', 'content-type': 'application/json' })
  assert.deepEqual(JSON.parse(String(sent[0].init.body)), { host: 'makeyourmindup.ai', path: '/why', bot: 'gptbot' })
})

test('a failing ingest is swallowed', async () => {
  const broken = (async () => { throw new Error('down') }) as unknown as typeof fetch
  await reportVisit('https://makeyourmindup.ai/', AGENTS[0][0], { token: 't' }, broken)
})

test('the middleware hands the report to waitUntil and returns nothing, so the response goes on unchanged', async () => {
  const waited: Promise<unknown>[] = []
  const event = { waitUntil: (p: Promise<unknown>) => { waited.push(p) } }
  const request = (ua: string) => ({ url: 'https://makeyourmindup.ai/why', headers: new Headers({ 'user-agent': ua }) })
  const before = process.env.AEO_CRAWLER_TOKEN
  try {
    delete process.env.AEO_CRAWLER_TOKEN
    assert.equal(middleware(request(AGENTS[0][0]) as never, event as never), undefined)
    assert.equal(waited.length, 0)
    process.env.AEO_CRAWLER_TOKEN = 't'
    process.env.AEO_CRAWLER_URL = 'http://127.0.0.1:9/never'
    assert.equal(middleware(request(AGENTS[0][0]) as never, event as never), undefined)
    assert.equal(waited.length, 1)
    assert.equal(middleware({ url: 'not a url', headers: new Headers({ 'user-agent': 'GPTBot' }) } as never, event as never), undefined)
  } finally {
    if (before === undefined) delete process.env.AEO_CRAWLER_TOKEN
    else process.env.AEO_CRAWLER_TOKEN = before
    delete process.env.AEO_CRAWLER_URL
  }
  await Promise.all(waited)
})

test('the matcher runs only for a crawler, on pages, Markdown copies and the text files', () => {
  const pattern = botPattern()
  for (const m of config.matcher) assert.deepEqual(m.has, [{ type: 'header', key: 'user-agent', value: pattern }])
  const re = new RegExp('^' + pattern + '$')
  for (const [ua] of AGENTS) assert.ok(re.test(ua) && re.test(ua.toLowerCase()), ua)
  for (const ua of READERS) assert.equal(re.test(ua), false, ua)
  const [home, rest] = config.matcher
  assert.equal(home.source, '/')
  const paths = new RegExp('^/(?:' + rest.source.slice('/:path('.length, -1) + ')$')
  for (const ok of ['/music', '/why', '/answers/who-gets-paid', '/companies', '/companies/suno', '/edition/2026-12-15', '/why.md', '/index.md', '/edition/2026-12-15.md', '/llms.txt', '/llms-full.txt', '/robots.txt']) assert.ok(paths.test(ok), ok)
  for (const no of ['/api/tally', '/_next/static/chunks/main.js', '/icon.png', '/hub/wordmark.svg', '/fonts/Anton.ttf', '/opengraph-image', '/sitemap.xml']) assert.equal(paths.test(no), false, no)
})
