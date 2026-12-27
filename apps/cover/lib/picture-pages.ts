import { unstable_cache } from 'next/cache'
import { cache } from 'react'
import { pastEditions } from './company-pages'
import { readBeside } from './hub'
import { parseHeadlines, parseTools, sharesOf, type Headlines, type Shares, type Tool } from './pictures'
import { latestEdition } from './published'

// Kept for an hour and filed under the feed they came from, as lib/number-pages.ts keeps the numbers; change the number
// when a shape changes. A read that fails is never kept: Next uses the last good one, and with none the picture is left out.
const kept = <T>(name: string, read: () => Promise<T>) => unstable_cache(read, [name, '1', process.env.HUB_URL ?? ''], { revalidate: 3600 })
const headlines = kept('picture-headlines', async () => parseHeadlines(await readBeside('headlines')))
const tools = kept('picture-tools', async () => parseTools(await readBeside('tools')))

export const headlinePicture = cache((): Promise<Headlines | null> => headlines().catch(() => null))
export const toolPicture = cache((): Promise<Tool[] | null> => tools().catch(() => null))
export const sharePicture = cache(async (): Promise<Shares | null> => {
  const [edition, all] = await Promise.all([latestEdition().catch(() => null), pastEditions().catch(() => [])])
  return edition && sharesOf(edition.ticker, all)
})
