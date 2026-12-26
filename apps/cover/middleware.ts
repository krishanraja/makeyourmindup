import type { NextFetchEvent, NextRequest } from 'next/server'
import { reportVisit } from './lib/crawler'

// Counts AI crawler visits to the pages and their Markdown copies (the ruling of 15 Dec 2026). It reports after the
// response, never changes, delays or blocks it, and swallows every error. With AEO_CRAWLER_TOKEN unset it does nothing;
// AEO_CRAWLER_URL may point the report somewhere else. The matcher runs it only on page paths, .md, llms.txt and
// robots.txt, and only for a user agent that names a crawler in lib/crawler.ts, so a reader's visit never invokes it.
export function middleware(request: NextRequest, event: NextFetchEvent) {
  try {
    const env = { token: process.env.AEO_CRAWLER_TOKEN, endpoint: process.env.AEO_CRAWLER_URL }
    if (env.token) event.waitUntil(reportVisit(request.url, request.headers.get('user-agent'), env))
  } catch {
    // Never in the reader's way.
  }
}

// The user-agent pattern is botPattern() in lib/crawler.ts written out, because Next reads this config without running
// it; tests/crawler.test.ts holds the two together.
export const config = {
  matcher: [
    { source: '/', has: [{ type: 'header', key: 'user-agent', value: '.*([Oo][Aa][Ii]-[Ss][Ee][Aa][Rr][Cc][Hh][Bb][Oo][Tt]|[Cc][Hh][Aa][Tt][Gg][Pp][Tt]-[Uu][Ss][Ee][Rr]|[Gg][Pp][Tt][Bb][Oo][Tt]|[Cc][Ll][Aa][Uu][Dd][Ee]-[Ss][Ee][Aa][Rr][Cc][Hh][Bb][Oo][Tt]|[Cc][Ll][Aa][Uu][Dd][Ee]-[Uu][Ss][Ee][Rr]|[Cc][Ll][Aa][Uu][Dd][Ee][Bb][Oo][Tt]|[Pp][Ee][Rr][Pp][Ll][Ee][Xx][Ii][Tt][Yy]-[Uu][Ss][Ee][Rr]|[Pp][Ee][Rr][Pp][Ll][Ee][Xx][Ii][Tt][Yy][Bb][Oo][Tt]|[Bb][Yy][Tt][Ee][Ss][Pp][Ii][Dd][Ee][Rr]|[Aa][Pp][Pp][Ll][Ee][Bb][Oo][Tt]|[Mm][Ee][Tt][Aa]-[Ee][Xx][Tt][Ee][Rr][Nn][Aa][Ll][Aa][Gg][Ee][Nn][Tt]|[Cc][Cc][Bb][Oo][Tt]|[Dd][Ee][Ee][Pp][Ss][Ee][Ee][Kk]|[Xx][Aa][Ii]|[Gg][Rr][Oo][Kk]|[Mm][Ii][Ss][Tt][Rr][Aa][Ll][Aa][Ii]-[Uu][Ss][Ee][Rr]|[Dd][Uu][Cc][Kk][Aa][Ss][Ss][Ii][Ss][Tt][Bb][Oo][Tt]).*' }] },
    {
      source: '/:path(music|film-tv|gaming|sport|publishing-media|art-design|creative-24|editions|why|terms|privacy|members|companies(?:/[a-z0-9-]+)?|answers/[a-z0-9-]+|edition/\\d{4}-\\d{2}-\\d{2}|.+\\.md|llms\\.txt|llms-full\\.txt|robots\\.txt)',
      has: [{ type: 'header', key: 'user-agent', value: '.*([Oo][Aa][Ii]-[Ss][Ee][Aa][Rr][Cc][Hh][Bb][Oo][Tt]|[Cc][Hh][Aa][Tt][Gg][Pp][Tt]-[Uu][Ss][Ee][Rr]|[Gg][Pp][Tt][Bb][Oo][Tt]|[Cc][Ll][Aa][Uu][Dd][Ee]-[Ss][Ee][Aa][Rr][Cc][Hh][Bb][Oo][Tt]|[Cc][Ll][Aa][Uu][Dd][Ee]-[Uu][Ss][Ee][Rr]|[Cc][Ll][Aa][Uu][Dd][Ee][Bb][Oo][Tt]|[Pp][Ee][Rr][Pp][Ll][Ee][Xx][Ii][Tt][Yy]-[Uu][Ss][Ee][Rr]|[Pp][Ee][Rr][Pp][Ll][Ee][Xx][Ii][Tt][Yy][Bb][Oo][Tt]|[Bb][Yy][Tt][Ee][Ss][Pp][Ii][Dd][Ee][Rr]|[Aa][Pp][Pp][Ll][Ee][Bb][Oo][Tt]|[Mm][Ee][Tt][Aa]-[Ee][Xx][Tt][Ee][Rr][Nn][Aa][Ll][Aa][Gg][Ee][Nn][Tt]|[Cc][Cc][Bb][Oo][Tt]|[Dd][Ee][Ee][Pp][Ss][Ee][Ee][Kk]|[Xx][Aa][Ii]|[Gg][Rr][Oo][Kk]|[Mm][Ii][Ss][Tt][Rr][Aa][Ll][Aa][Ii]-[Uu][Ss][Ee][Rr]|[Dd][Uu][Cc][Kk][Aa][Ss][Ss][Ii][Ss][Tt][Bb][Oo][Tt]).*' }],
    },
  ],
}
