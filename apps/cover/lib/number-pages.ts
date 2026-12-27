import { unstable_cache } from 'next/cache'
import { cache } from 'react'
import { readNumbers } from './hub'
import { measured, parseNumbers, type Measured } from './numbers'
import { londonDay } from './publication-data'

// Kept as one answer for an hour and filed under the feed it came from; change the number when its shape changes. A
// read that fails is never kept, and Next uses the last good one in its place, so while the feed is down every page
// keeps its numbers.
const stored = unstable_cache(async () => parseNumbers(await readNumbers()), ['numbers', '1', process.env.HUB_URL ?? ''], { revalidate: 3600 })

/** Every number the site can show now. Null only when there has never been a good read. */
export const numberPages = cache((): Promise<Measured[] | null> => stored().then(series => measured(series, londonDay()), () => null))
