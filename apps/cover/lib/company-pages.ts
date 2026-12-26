import { cache } from 'react'
import { companies, type Companies } from './companies'
import { archiveDates, readDates } from './published'

/** How far back the company pages read. Each past edition is one small request, kept for an hour. */
export const EDITIONS_READ = 60

/** The companies in the editions so far, or null when they could not all be read. A partial read is never shown: a
 *  company would lose stories, or its whole page, because one request timed out. */
export const companyPages = cache(async (): Promise<Companies | null> => {
  const dates = (await archiveDates())?.slice(0, EDITIONS_READ)
  if (!dates?.length) return null
  const editions = await readDates(dates)
  return editions.length === dates.length ? companies(editions) : null
})
