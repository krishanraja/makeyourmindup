import { cache } from 'react'
import { recut } from './edition'
import { isEditionDate, parseSnapshot, readHub, type Snapshot } from './hub'
import { londonDay } from './publication-data'

export const today = londonDay
export const publishedDay = (day: unknown): day is string => isEditionDate(day) && day <= today()

function published(raw: unknown) {
  const snapshot = parseSnapshot(raw)
  if (!publishedDay(snapshot.edition_date) || Date.parse(snapshot.generated_at) > Date.now()) {
    throw new Error('Unpublished issue')
  }
  return snapshot
}

export const datedEdition = cache(async (date: string) => {
  if (!publishedDay(date)) return null
  const raw = await readHub({ date }, date === today() ? 900 : 3600)
  if (raw === null) return null
  const snapshot = published(raw)
  // An older hub may ignore the date parameter and return the latest issue.
  return snapshot.edition_date === date ? snapshot : null
})

export const archiveDates = cache(async (): Promise<string[] | null> => {
  try {
    const raw = await readHub({ archive: '1' })
    if (raw?.ok !== true || !Array.isArray(raw.dates) || !raw.dates.every(isEditionDate)) return null
    return [...new Set<string>(raw.dates.filter(publishedDay))].sort().reverse()
  } catch {
    return null
  }
})

/** Content, metadata and share images must use the same verified issue.
 * Try at most one dated fallback. The archive list alone cannot prove its content. */
export const latestEdition = cache(async () => {
  const [issue, dates] = await Promise.all([
    readHub().then(published).catch(() => null),
    archiveDates(),
  ])
  const newest = dates?.[0]
  if (newest && (!issue || newest > issue.edition_date)) {
    return (await datedEdition(newest).catch(() => null)) || issue
  }
  return issue
})

export const latestLead = cache(async () => {
  const edition = await latestEdition()
  return edition && { date: edition.edition_date, story: recut(edition, 'all').lead }
})

/** A week ending on this issue and the next filed day, including when the
 * selected issue is far outside the two most recent weeks. */
export function issueDays(dates: string[] | null, date: string) {
  const days = (dates || []).filter(day => day <= date).slice(0, 7)
  const next = (dates || []).filter(day => day > date).at(-1)
  return { days, next }
}

export async function readDates(dates: string[]) {
  const editions: Snapshot[] = []
  for (let i = 0; i < dates.length; i += 8) {
    const rows = await Promise.all(dates.slice(i, i + 8).map(day => datedEdition(day).catch(() => null)))
    editions.push(...rows.filter((row): row is Snapshot => row !== null))
  }
  return editions
}

export const recentEditions = cache(async () => {
  const dates = await archiveDates()
  return dates ? readDates(dates.slice(0, 14)) : []
})
