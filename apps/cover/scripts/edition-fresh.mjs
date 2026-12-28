// Is today's Edition there? The rule check-connections.mjs uses, kept apart so a test can hold it with no network.
//
// The Edition is filed every day, weekends and Christmas Day included: content-engine's archive holds one for each of
// the sixteen days from 13 to 28 December 2026. The morning run is at 06:00 UTC, and Control Center gives that job
// three hours' grace before it calls it late. So from 09:00 in London today's Edition must be there, and before that
// yesterday's will do. One missed day fails.
const DUE_HOUR = 9
const calendar = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit' })
export const londonDay = instant => calendar.format(instant)
/** The oldest day the newest Edition may carry at this moment. */
export const dueDay = now => londonDay(new Date(now.getTime() - DUE_HOUR * 3600_000))

/** An answer read as JSON, or an error that says what came instead of it. */
export function parsed(text, who) {
  const body = text.trim()
  if (!body) throw Error(`${who} answered with an empty body`)
  let value
  try { value = JSON.parse(body) } catch {
    throw Error(`${who} answered with ${body.startsWith('<') ? 'a web page, such as an error or a bot check,' : 'something unreadable'} and not with data`)
  }
  if (value === null || typeof value !== 'object') throw Error(`${who} answered with no data in it`)
  return value
}

/** The newest Edition, or an error naming what is wrong with it. Not knowing is never a pass. */
export function freshEdition(body, now = new Date()) {
  const e = body?.edition ?? body?.snapshot ?? body, day = e?.edition_date
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day ?? '') || londonDay(new Date(`${day}T12:00:00Z`).getTime() || 0) !== day) throw Error('it carries no date that can be read')
  if (!Array.isArray(e.items) || !e.items[0]?.id) throw Error(`the Edition of ${day} has no stories`)
  if (day > londonDay(now)) throw Error(`the newest is dated ${day}, which has not come yet`)
  const due = dueDay(now)
  if (day < due) throw Error(`the Edition of ${due} is missing: the newest is ${day}`)
  return { day, stories: e.items.length, first: e.items[0].id }
}
