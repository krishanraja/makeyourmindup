import { Fragment, type CSSProperties } from 'react'
import { billGap, billLines, CAP, lineOf, type BillLine, type BillSetting } from '@/lib/bill'

/**
 * A headline set like a newspaper bill (the News Bill look Krish approved from pictures on 25 Dec 2026): a few lines,
 * each sized so its letters run the full measure. The lines and their widths come from lib/bill.ts, and CSS container
 * units turn each width into a font size, so it is laid out before the page paints, with no script, and nothing moves.
 * The words stay ordinary text in their own case, with a real space between lines, so copying, a screen reader and the
 * Markdown copy all read the sentence as written. It draws only spans: the heading or link around it stays the parent.
 */
export function Bill({ text, set, className = '' }: { text: string; set: BillSetting; className?: string }) {
  const lines = billLines(text, set)
  // Sizes travel as shares of the measure, so the same headline keeps its shape at any width.
  const box = { '--bill-max': ((100 * set.maxCap) / CAP / set.width).toFixed(3), '--bill-gap': ((100 * billGap(lines, set)) / set.width).toFixed(3) } as CSSProperties
  return (
    <span className={'bill ' + className} style={box}>
      {lines.map((line, i) => (
        <Fragment key={i}>
          {i > 0 && !line.tight && ' '}
          <span className="bill-l" style={{ '--w': line.w.toFixed(4), '--l': line.l.toFixed(4) } as CSSProperties}>
            {line.text}
          </span>
        </Fragment>
      ))}
    </span>
  )
}

/** The lines of `lines` that make up each of `runs`, with whether a space stands before each. The words are matched in
 *  order, so a line that starts inside a word is known by there being no space before it in the text. */
function gather(text: string, runs: string[], lines: BillLine[]) {
  let at = 0
  const placed = lines.map((line) => {
    const start = text.indexOf(line.text, at)
    at = start + line.text.length
    return { line, start, spaced: start > 0 && text[start - 1] === ' ' }
  })
  let from = 0
  return runs.map((run) => {
    const start = text.indexOf(run, from)
    from = start + run.length
    return placed.filter((p) => p.start >= start && p.start < from)
  })
}

/**
 * A headline with two settings: broken into short lines that each fill a phone, and running in fewer, longer lines where
 * there is room. It is one run of text either way. A long line is sized by its own width (--w and --l on .bill-run) and
 * a short one by its own, so neither needs a script or a second copy of the words; bill.css picks by the width of the
 * place itself. With no `runs` the whole text is one long line: the name of a page beside the edition.
 * `phone` chooses the short lines by hand, for a name whose one long word no break between words can help; a line
 * that ends inside a word is followed by no space, so the text stays exactly as written.
 */
export function BillTitle({ text, set, desk, phone, runs = [text] }: { text: string; set: BillSetting; desk: BillSetting; phone?: string[]; runs?: string[] }) {
  // Each long line is broken by itself, so a short line never holds the end of one and the start of the next.
  const lines = phone ? phone.map(lineOf) : runs.flatMap((run) => billLines(run, { ...set, target: set.target / runs.length }))
  const long = runs.map(lineOf)
  const share = (px: number, { width }: BillSetting) => ((100 * px) / width).toFixed(3)
  const box = { '--bill-max': share(set.maxCap / CAP, set), '--bill-gap': share(billGap(lines, set), set),
    '--bill-max-long': share(desk.maxCap / CAP, desk), '--bill-gap-long': share(billGap(long, desk), desk) } as CSSProperties
  return (
    <span className="bill" style={box}>
      {gather(text, runs, lines).map((run, r) => (
        <Fragment key={r}>
          {r > 0 && ' '}
          <span className="bill-run" style={{ '--w': long[r].w.toFixed(4), '--l': long[r].l.toFixed(4) } as CSSProperties}>
            {run.map(({ line, spaced }, i) => (
              <Fragment key={i}>
                {i > 0 && spaced && ' '}
                <span className="bill-l" style={{ '--w': line.w.toFixed(4), '--l': line.l.toFixed(4) } as CSSProperties}>
                  {line.text}
                </span>
              </Fragment>
            ))}
          </span>
        </Fragment>
      ))}
    </span>
  )
}
