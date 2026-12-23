/** A source or article must be usable as a public HTTPS link. */
export function https(value: unknown): value is string {
  if (typeof value !== 'string' || !/^https:\/\/[^\s<>"\\]+$/i.test(value)) return false
  try {
    const url = new URL(value)
    return !url.username && !url.password
  } catch {
    return false
  }
}

export function isEditionDate(day: unknown): day is string {
  if (typeof day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return false
  const time = Date.parse(day)
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === day
}

/** Date.parse normalises some impossible days, and silently applies the host zone to local times. */
export function isTimestamp(value: unknown): value is string {
  return typeof value === 'string' &&
    /^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(value) &&
    isEditionDate(value.slice(0, 10)) && Number.isFinite(Date.parse(value))
}

const calendar = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit',
})

/** Edition dates are London calendar days, never the server or reader's local midnight. */
export const londonDay = (instant = new Date()) => calendar.format(instant)

/** Modern UK issue dates begin at 00:00 UTC in winter and 23:00 UTC on
 * the previous day in summer. Check the actual midnight, even on clock changes. */
export function londonMidnight(day: string) {
  const utc = Date.parse(day)
  const summer = utc - 3600_000
  return londonDay(new Date(summer)) === day ? summer : utc
}

/** The end of a London issue is the next calendar midnight, which may
 * be 23 or 25 hours from the start when the clocks change. */
export function editionEnds(day: string) {
  const next = new Date(Date.parse(day) + 86_400_000).toISOString().slice(0, 10)
  return londonMidnight(next)
}
