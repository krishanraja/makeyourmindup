// Which AI crawler asked for a page, for the visit counts in Control Center (the ruling of 15 Dec 2026). Counts only:
// the report carries the host, the path and the crawler's slug, never an IP address, the full user agent, a query string
// or a cookie. The table is the fleet's shared contract, checked in this order, and the first match wins.
// Google-Extended is a robots.txt token only and never appears in a user agent, so it is not counted.

export const BOTS: readonly (readonly [slug: string, needles: readonly string[]])[] = [
  ['oai-searchbot', ['OAI-SearchBot']],
  ['chatgpt-user', ['ChatGPT-User']],
  ['gptbot', ['GPTBot']],
  ['claude-searchbot', ['Claude-SearchBot']],
  ['claude-user', ['Claude-User']],
  ['claudebot', ['ClaudeBot']],
  ['perplexity-user', ['Perplexity-User']],
  ['perplexitybot', ['PerplexityBot']],
  ['bytespider', ['Bytespider']],
  ['applebot', ['Applebot']],
  ['meta-externalagent', ['meta-externalagent']],
  ['ccbot', ['CCBot']],
  ['deepseekbot', ['DeepSeek']],
  ['xai', ['xAI', 'Grok']],
  ['mistral', ['MistralAI-User']],
  ['duckassist', ['DuckAssistBot']],
]

/** The crawler's slug, or null for anyone else. The match ignores case. */
export function classifyBot(userAgent: string | null | undefined): string | null {
  if (!userAgent) return null
  const ua = userAgent.toLowerCase()
  for (const [slug, needles] of BOTS) if (needles.some(n => ua.includes(n.toLowerCase()))) return slug
  return null
}

/** Every needle as one case-insensitive pattern, for the middleware matcher (which takes a literal and no flags). */
export const botPattern = () => '.*(' + BOTS.flatMap(([, needles]) => needles)
  .map(n => [...n].map(ch => /[a-z]/i.test(ch) ? '[' + ch.toUpperCase() + ch.toLowerCase() + ']' : ch.replace(/[.]/g, '\\.')).join(''))
  .join('|') + ').*'

export const INGEST = 'https://controlcenter.krishraja.com/api/growth/crawler-visits'

/** The visit as the ingest takes it: the host lowercase without a port, the path alone, cut to 300 characters. */
export function visit(url: string, bot: string) {
  const u = new URL(url)
  return { host: u.hostname.toLowerCase(), path: u.pathname.slice(0, 300), bot }
}

/** Reports one crawler visit. It never throws: a failure loses one count and nothing else. */
export async function reportVisit(url: string, userAgent: string | null, env: { token?: string; endpoint?: string }, send: typeof fetch = fetch) {
  try {
    if (!env.token) return
    const bot = classifyBot(userAgent)
    if (!bot) return
    await send(env.endpoint || INGEST, {
      method: 'POST',
      headers: { authorization: 'Bearer ' + env.token, 'content-type': 'application/json' },
      body: JSON.stringify(visit(url, bot)),
    })
  } catch {
    // A lost count never touches the reader's response.
  }
}
