// How a measured number is written, for the pages and for the chart in the browser. It holds no words from
// content/numbers.json, so the chart's script stays small.
export type Unit = 'index' | 'percent' | 'count'
const whole = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 0 })
const short = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 1 })
const one = new Intl.NumberFormat('en-GB', { minimumFractionDigits: 1, maximumFractionDigits: 1 })

/** A value as a reader meets it: 24.7%, 49, 1,503, 66.9 million. */
export const written = (value: number, unit: Unit) =>
  unit === 'percent' ? one.format(value) + '%' : unit === 'count' && value >= 1e6 ? short.format(value / 1e6) + ' million' : whole.format(value)

/** An average said as "about": two figures, because a third would claim more than an average of four weeks knows. */
export const roughly = (value: number) => value > 0 ? Number(value.toPrecision(2)) : 0

/** The same on the side of a chart, where there is room for four or five characters. */
export const tick = (value: number, unit: Unit) =>
  unit === 'percent' ? short.format(value) + '%' : value >= 1e6 ? short.format(value / 1e6) + 'm' : short.format(value)

/** Three to five round lines from nought to just above the highest value. Every chart starts at nought, so a small move
 *  never looks like a large one. */
export function scale(highest: number): number[] {
  if (!(highest > 0)) return [0, 1]
  const size = 10 ** Math.floor(Math.log10(highest))
  const step = [0.1, 0.2, 0.25, 0.5, 1, 2, 2.5, 5].map(n => n * size).find(n => Math.ceil(highest / n - 1e-9) <= 4)!
  return Array.from({ length: Math.ceil(highest / step - 1e-9) + 1 }, (_, i) => i * step)
}

/** How far along each day is, from 0 to 1, by the calendar: a missed week leaves its gap. */
export function along(days: string[]): number[] {
  const at = days.map(d => Date.parse(d)), span = at[at.length - 1] - at[0]
  return at.map(t => span ? (t - at[0]) / span : 0)
}
/** The nearest day to a place along the chart. */
export const nearest = (places: number[], x: number) => places.reduce((best, p, i) => Math.abs(p - x) < Math.abs(places[best] - x) ? i : best, 0)
