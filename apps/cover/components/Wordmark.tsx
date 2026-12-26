/** The one-line mark (the icon as the O). On a themed page it follows the reader's theme: cream and mint on ink, ink
 *  and deep mint on paper; both are in the page and CSS shows the one that matches data-theme, so the right mark paints
 *  first with no flash. On a sheet of colour (`on="colour"`) it is drawn in ink alone, because the deep mint of the
 *  light drawing cannot be read on butter, coral, lilac or mint (1.89 to 3.86 to 1). */
export function Wordmark({ width, height, className = '', on = 'theme' }: { width: number; height: number; className?: string; on?: 'theme' | 'colour' }) {
  if (on === 'colour') return <img className={className} src="/hub/wordmark-on-colour.svg" alt="Make Your Mind Up" width={width} height={height} />
  return (
    <>
      <img className={'th-dark ' + className} src="/hub/wordmark.svg" alt="Make Your Mind Up" width={width} height={height} />
      <img className={'th-light ' + className} src="/hub/wordmark-ink.svg" alt="" aria-hidden="true" width={width} height={height} />
    </>
  )
}
