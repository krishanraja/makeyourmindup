// The headline setter of the News Bill look (Ruling, Krish, 2026-12-25: this venture takes the look he approved from
// pictures). A daily headline is set like a newspaper bill: broken into a few lines, each line sized so its letters
// run from one edge of the measure to the other. The breaks and each line's width are worked out here, from the
// headline face's own widths (lib/anton-widths.json, written by scripts/anton-widths.py), so the page needs no script
// to lay a headline out and nothing moves after it paints. components/Bill.tsx draws the result as ordinary text.
import table from './anton-widths.json'

const advance = table.advance as Record<string, number>
const kern = table.kern as Record<string, number>
const lsb = table.lsb as Record<string, number>
const rsb = table.rsb as Record<string, number>
const below = table.below as Record<string, number>
const above = table.above as Record<string, number>
/** The height of a capital, as a share of the font size. */
export const CAP = table.cap
/** A character the face does not carry is drawn in a fallback face; this is a fair guess at its width. Chinese, Japanese
 *  and Korean characters fill a whole square, so a line that holds them is sized for that and never runs off the sheet. */
const UNKNOWN = 0.6
const unknown = (ch: string) => (/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\u3000-\u303f\uff01-\uff60]/u.test(ch) ? 1 : UNKNOWN)

/** Where one placement of a headline wants it: the measure it fills, the height its lines should add up to, the gap
 *  between lines and the tallest a capital may get, all in px at the size the placement was drawn at. Everything
 *  scales with the measure, so only the proportions matter. */
export type BillSetting = { width: number; target: number; gap: number; maxCap: number; maxLines?: number }
export type BillLine = {
  /** The words of the line, as written. CSS sets them in capitals. */
  text: string
  /** How wide the line's ink is, in em, once it is in capitals. */
  w: number
  /** The blank the first letter carries on its left, in em, taken back so every line starts on the same edge. */
  l: number
  /** The line starts inside a hyphenated word, straight after its hyphen: no space goes before it. */
  tight?: boolean
}

// An accented capital kerns as its plain letter does.
const plain = (ch: string) => {
  const base = ch.normalize('NFD')[0]
  return base && base.charCodeAt(0) < 128 ? base : ch
}

function measure(text: string): { w: number; l: number } {
  const chars = [...text.toUpperCase()]
  let w = 0
  let before = ''
  for (const ch of chars) {
    w += advance[ch] ?? advance[plain(ch)] ?? unknown(ch)
    if (before) w += kern[plain(before) + plain(ch)] ?? 0
    before = ch
  }
  const first = chars[0] ?? ''
  const last = chars[chars.length - 1] ?? ''
  const l = lsb[first] ?? lsb[plain(first)] ?? 0
  return { w: Math.max(0.05, w - l - (rsb[last] ?? rsb[plain(last)] ?? 0)), l }
}

/** A whole headline as one line. */
export const lineOf = (text: string): BillLine => ({ text, ...measure(text) })

/** The width of a line's ink in em, once it is in capitals. */
export const lineWidth = (text: string) => measure(text).w

const JOINING = new Set(['a', 'an', 'the', 'and', 'or', 'but', 'of', 'to', 'in', 'on', 'at', 'by', 'for', 'with', 'as', 'from'])

// A long hyphenated word may also break after a hyphen, as a compositor would break it, when nothing else fills the place.
const LONG_WORD = 13
function pieces(text: string): { t: string; tight: boolean }[] {
  return text.trim().split(/\s+/).filter(Boolean).flatMap((word) => {
    const parts = word.length >= LONG_WORD ? word.split(/(?<=[\p{L}\p{N}]-)(?=[\p{L}\p{N}])/u) : [word]
    return parts.map((t, i) => ({ t, tight: i > 0 }))
  })
}
const setLine = (run: { t: string; tight: boolean }[]) => run.map((p, i) => (i && !p.tight ? ' ' : '') + p.t).join('')

/** Every way to cut `count` words into `lines` runs, as the index each run starts at. */
function* cuts(count: number, lines: number, from = 1, head: number[] = [0]): Generator<number[]> {
  if (head.length === lines) return void (yield head)
  for (let i = from; i <= count - (lines - head.length); i++) yield* cuts(count, lines, i + 1, [...head, i])
}

/**
 * Break a headline into the lines that best fill its place. Every break into one to six lines is tried; the winner is
 * the one whose stack of lines comes closest to the height wanted while keeping the lines close to one size and every
 * line out to the edge, because a bill with one giant word, one tiny line or a line that stops short reads badly. No word is ever dropped, split or reordered.
 */
export function billLines(text: string, { width, target, gap, maxCap, maxLines = 6 }: BillSetting): BillLine[] {
  const words = pieces(text)
  if (!words.length) return []
  const seen = new Map<string, { w: number; l: number }>()
  const run = (a: number, b: number) => {
    const key = a + ':' + b
    let m = seen.get(key)
    if (!m) seen.set(key, (m = measure(setLine(words.slice(a, b)))))
    return m
  }
  let best: { score: number; at: number[] } | null = null
  for (let n = 1; n <= Math.min(maxLines, words.length); n++) {
    for (const at of cuts(words.length, n)) {
      let tall = 0, short = Infinity, height = gap * (n - 1), empty = 0
      for (let i = 0; i < n; i++) {
        const full = (CAP * width) / run(at[i], at[i + 1] ?? words.length).w
        const cap = Math.min(full, maxCap)
        height += cap
        if (cap > tall) tall = cap
        if (cap < short) short = cap
        // A line held at the tallest capital stops short of the measure: how much of the line it leaves empty.
        if (1 - cap / full > empty) empty = 1 - cap / full
      }
      // A line that ends on a small joining word ("a hotel by") leaves the next line starting mid-thought.
      let hanging = 0
      let split = 0
      for (let i = 1; i < n; i++) {
        if (words[at[i]].tight) split++
        else if (JOINING.has(words[at[i] - 1].t.toLowerCase())) hanging++
      }
      const score = Math.abs(height - target) / target + 0.6 * (tall / short - 1) + empty + 0.08 * hanging + (split ? 0.26 + 0.04 * split : 0)
      if (!best || score < best.score - 1e-9) best = { score, at }
    }
  }
  const at = best!.at
  return at.map((start, i) => {
    const end = at[i + 1] ?? words.length
    return { text: setLine(words.slice(start, end)), ...run(start, end), ...(words[start].tight ? { tight: true } : {}) }
  })
}

/**
 * The space between the lines of a headline, in the setting's own px. It is the setting's gap unless a line carries a
 * comma's tail, a cedilla or an accent that would touch the line beside it: then every line of that headline stands that
 * much further apart, so the stack stays even and the tail keeps the whole gap under it. With less, a comma over a U
 * reads as an accent on it.
 */
export function billGap(lines: BillLine[], set: BillSetting): number {
  return lines.slice(1).reduce((wide, line, i) => {
    const needed = billReach(lines[i], set).below + billReach(line, set).above
    return needed ? Math.max(wide, needed + set.gap) : wide
  }, set.gap)
}
/** The font size a line is drawn at, in the setting's own px. */
export const billSize = (line: BillLine, { width, maxCap }: BillSetting) => Math.min(width / line.w, maxCap / CAP)
/** How far a line's ink reaches under its foot and over its capitals, in the setting's own px. */
export function billReach(line: BillLine, set: BillSetting) {
  const most = (table: Record<string, number>) => billSize(line, set) * Math.max(0, ...[...line.text.toUpperCase()].map((ch) => table[ch] ?? 0))
  return { below: most(below), above: most(above) }
}

/** The settings of every place a headline is set (the plan's sizes, measured off the approved pictures). */
export const BILL = {
  /** The page's one question, across the opening sheet. */
  opening: { width: 1360, target: 324, gap: 26, maxCap: 170 },
  openingPhone: { width: 354, target: 360, gap: 12, maxCap: 110 },
  /** A story beside its photograph. */
  story: { width: 760, target: 380, gap: 18, maxCap: 110 },
  /** A story across the whole sheet. */
  storyWide: { width: 1360, target: 450, gap: 18, maxCap: 170 },
  storyPhone: { width: 354, target: 200, gap: 9, maxCap: 72 },
  /** A section's name. */
  section: { width: 1360, target: 110, gap: 10, maxCap: 110 },
  sectionPhone: { width: 354, target: 110, gap: 10, maxCap: 72 },
  /** The name of a page beside the edition (BillTitle): one line on a desk, held at the tallest capital. */
  title: { width: 1360, target: 285, gap: 0, maxCap: 285, maxLines: 1 },
  titlePhone: { width: 354, target: 150, gap: 9, maxCap: 128 },
  /** A reader's question as the name of its answer page: a few long lines on a desk, more on a phone. */
  question: { width: 1360, target: 320, gap: 20, maxCap: 205, maxLines: 3 },
  questionPhone: { width: 354, target: 240, gap: 10, maxCap: 90 },
  /** The page that is not there: its number, and its title beside it. */
  missing: { width: 850, target: 500, gap: 0, maxCap: 500 },
  missingTitle: { width: 430, target: 285, gap: 16, maxCap: 200 },
  /** The closing sheet. */
  closing: { width: 1360, target: 520, gap: 24, maxCap: 300 },
  closingPhone: { width: 354, target: 160, gap: 12, maxCap: 80 },
} satisfies Record<string, BillSetting>
