/** Share moves in words a layperson reads at once (Krish, 2 Dec 2026: "Nothing should be cryptic and tough to understand
 *  at a glance for a layperson (the creative index is)"): company names instead of ticker symbols, "up 1.9%" instead of
 *  "+1.90%", and no index level. */
export const plainName = (name: string) =>
  name.replace(/^The /, '').replace(/,? (Inc\.?|Corporation|Company|Entertainment|Group Holdings|Holdings|Group|Interactive|plc|Ltd)$/i, '')

/** "up 1.9%", "down 3.4%", "flat" or "no price yet". */
export function moveWords(n: number | null | undefined) {
  if (typeof n !== 'number' || !Number.isFinite(n)) return 'no price yet'
  if (Math.abs(n) < 0.05) return 'flat'
  return (n > 0 ? 'up ' : 'down ') + Math.abs(n).toFixed(1) + '%'
}
export const moveClass = (n: number | null | undefined) => (typeof n !== 'number' ? '' : n >= 0 ? 'up' : 'down')
export const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/** The date the prices are from, as "1 Dec", read from the snapshot's as_of (an ISO time or "Close, 1 Dec 2026 (delayed)"). */
export function closeDay(asOf: string | null) {
  if (!asOf) return null
  const iso = Date.parse(asOf)
  if (!Number.isNaN(iso) && /^\d{4}-\d{2}-\d{2}/.test(asOf))
    return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(iso))
  const m = asOf.match(/(\d{1,2} [A-Z][a-z]{2})/)
  return m ? m[1] : null
}
