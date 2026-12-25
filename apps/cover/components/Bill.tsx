import { Fragment, type CSSProperties } from 'react'
import { billLines, CAP, type BillSetting } from '@/lib/bill'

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
  const box = { '--bill-max': ((100 * set.maxCap) / CAP / set.width).toFixed(3), '--bill-gap': ((100 * set.gap) / set.width).toFixed(3) } as CSSProperties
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
