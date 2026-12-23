import { cache } from 'react'
import { notFound } from 'next/navigation'
import { deskKeys, desks } from './desks'
import { archiveDates, recentEditions } from './published'

export const deskEdition = cache(async (slug: string) => {
  const key = deskKeys.find(key => desks[key].slug === slug)
  if (!key) notFound()
  const [issues, dates] = await Promise.all([recentEditions(), archiveDates()])
  const incomplete = !dates || issues.length < Math.min(14, dates.length)
  const seen = new Set<string>()
  // Issues arrive newest first. Carrying a story into another edition must
  // not put an older version of it back above a correction.
  const stories = issues.flatMap(issue => issue.items.filter(item => {
    if (seen.has(item.id)) return false
    seen.add(item.id)
    return item.subsector === key
  }).sort((a, b) => b.date.localeCompare(a.date)).map(item => ({ date: issue.edition_date, item })))
  return { key, desk: desks[key], stories, latest: issues[0], incomplete }
})
