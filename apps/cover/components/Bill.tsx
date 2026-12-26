import { Fragment, type CSSProperties } from 'react'
import { billGap, billLines, CAP, lineOf, type BillSetting } from '@/lib/bill'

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
          {i > 0 && ' '}
          <span className="bill-l" style={{ '--w': line.w.toFixed(4), '--l': line.l.toFixed(4) } as CSSProperties}>
            {line.text}
          </span>
        </Fragment>
      ))}
    </span>
  )
}

/**
 * The name of a page beside the edition: one line across the whole measure on a desk, and on a phone broken into lines
 * that each fill it. It is one run of text either way. The desk's single line is sized by the whole name's width
 * (--w and --l on .bill-run) and the phone's by each line's own, so neither needs a script or a second copy of the words.
 * `phone` chooses the phone's lines by hand, for a name whose one long word no break between words can help; a line
 * that ends inside a word is followed by no space, so the text stays exactly as written.
 */
export function BillTitle({ text, set, desk, phone }: { text: string; set: BillSetting; desk: BillSetting; phone?: string[] }) {
  const lines = phone ? phone.map(lineOf) : billLines(text, set)
  const spaced = (i: number) => text.startsWith(lines.slice(0, i).reduce((all, l) => all + (all && text.startsWith(all + ' ' + l.text) ? ' ' : '') + l.text, '') + ' ')
  const whole = lineOf(text)
  const box = { '--bill-max': ((100 * set.maxCap) / CAP / set.width).toFixed(3), '--bill-gap': ((100 * billGap(lines, set)) / set.width).toFixed(3),
    '--bill-max-desk': ((100 * desk.maxCap) / CAP / desk.width).toFixed(3) } as CSSProperties
  return (
    <span className="bill bill-title" style={box}>
      <span className="bill-run" style={{ '--w': whole.w.toFixed(4), '--l': whole.l.toFixed(4) } as CSSProperties}>
        {lines.map((line, i) => (
          <Fragment key={i}>
            {i > 0 && spaced(i) && ' '}
            <span className="bill-l" style={{ '--w': line.w.toFixed(4), '--l': line.l.toFixed(4) } as CSSProperties}>
              {line.text}
            </span>
          </Fragment>
        ))}
      </span>
    </span>
  )
}
