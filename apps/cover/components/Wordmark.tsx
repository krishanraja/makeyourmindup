/** The one-line mark (the icon as the O) in the reader's theme: cream and mint on ink, ink and deep mint on paper. Both are in the page
 *  and CSS shows the one that matches data-theme, so the right mark paints first with no flash. */
export function Wordmark({ width, height, className = '' }: { width: number; height: number; className?: string }) {
  return (
    <>
      <img className={'th-dark ' + className} src="/hub/wordmark.svg" alt="Make Your Mind Up" width={width} height={height} />
      <img className={'th-light ' + className} src="/hub/wordmark-ink.svg" alt="" aria-hidden="true" width={width} height={height} />
    </>
  )
}
