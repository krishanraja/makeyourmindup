// This allowlist is shared by the form, subscription route and anonymous counter.
// No raw location, fragment, referrer or unknown query is forwarded.
import { CONFIG, subscribeUrl } from './content'

export const FROM = ['mym', 'mm', 'ctrl', 'ask', 'bf', 'li', 'ig', 'fb', 'yt', 'tt', 'sn', 'welcome'] as const
export type From = (typeof FROM)[number]
export const SRC = /^[a-z0-9][a-z0-9-]{0,31}$/
export const fromOf = (raw: unknown): From =>
  typeof raw === 'string' && (FROM as readonly string[]).includes(raw) ? raw as From : 'mym'
export const srcOf = (raw: unknown): string => typeof raw === 'string' && SRC.test(raw) ? raw : 'none'

const SITE = new URL(CONFIG.siteUrl)
const CAMPAIGN = /^[a-z0-9][a-z0-9_-]{0,63}$/
const UTM = ['utm_content', 'utm_source', 'utm_medium', 'utm_campaign']

export function campaignTag(query: URLSearchParams, key: string) {
  const values = query.getAll(key)
  return values.length === 1 && CAMPAIGN.test(values[0]) ? values[0] : null
}

/** The browser and the counted exit share one interpretation of ambiguous tags. */
export function campaignSource(query: URLSearchParams) {
  return { from: fromOf(campaignTag(query, 'from')), src: srcOf(campaignTag(query, 'src')) }
}

/** Rebuild the public page the form was on, with just Growth's validated tags. */
export function landing(raw: unknown): URL {
  const page = new URL('/', SITE)
  if (typeof raw !== 'string' || raw.length > 4096) return page
  try {
    const url = new URL(raw)
    if (url.protocol !== 'https:' || url.port || url.username || url.password ||
        ![SITE.hostname, SITE.hostname.replace(/^www\./, '')].includes(url.hostname)) return page
    if (/^\/(?:why|subscribe|edition\/\d{4}-\d{2}-\d{2})\/?$/.test(url.pathname)) page.pathname = url.pathname
    const query = url.searchParams
    const tags: string[] = query.has('subscribe') ? ['subscribe'] : []
    for (const key of ['from', 'src', ...UTM]) {
      const value = campaignTag(query, key)
      if (!value || (key === 'from' && value !== fromOf(value)) || (key === 'src' && !SRC.test(value))) continue
      tags.push(key + '=' + value)
    }
    page.search = tags.join('&')
  } catch { /* Without a valid address, use the cover without tags. */ }
  return page
}

/** Substack provides the alternative form. Even a failed attempt never puts an address in history. */
export function fallbackUrl(page: URL) {
  const url = new URL(subscribeUrl())
  for (const key of UTM) {
    const tag = campaignTag(page.searchParams, key)
    if (tag) url.searchParams.set(key, tag)
  }
  return url.href
}
