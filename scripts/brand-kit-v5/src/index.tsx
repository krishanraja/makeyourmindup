/* The pieces of the Make Your Mind Up design system. The headline's lines come from the website's own setter. */
import React from 'react'
import { BILL, billLines, type BillSetting } from '@/lib/bill'
import { Bill as Lines } from '../../../apps/cover/components/Bill'
import mark from './mark.json'

type Any = Record<string, any>
const cx = (...a: any[]) => a.filter(Boolean).join(' ')

export const SHEETS = { butter: 'paper paper-butter', coral: 'paper paper-coral', lilac: 'paper paper-lilac', mint: 'paper paper-mint', cream: 'paper paper-cream', page: 'paper-page' } as const

/** A sheet of flat colour from edge to edge. Its words keep to the measure. */
export function Sheet({ colour = 'butter', as: As = 'section', bare, className, children, ...rest }: Any) {
  return <As className={cx(SHEETS[colour as keyof typeof SHEETS] ?? SHEETS.butter, !bare && 'nb-sheet', className)} {...rest}>{children}</As>
}

const PLACES: Record<string, [BillSetting, BillSetting]> = {
  opening: [BILL.opening, BILL.openingPhone],
  story: [BILL.story, BILL.storyPhone],
  'story-wide': [BILL.storyWide, BILL.storyPhone],
  section: [BILL.section, BILL.sectionPhone],
  question: [BILL.question, BILL.questionPhone],
  closing: [BILL.closing, BILL.closingPhone],
}
/** A headline that fills its line, like a newspaper bill. */
export function Bill({ text, place = 'section', as: As = 'h2', className, ...rest }: Any) {
  const [desk, phone] = PLACES[place as string] ?? PLACES.section
  const words = String(text ?? '')
  return (
    <As className={cx('nb-bill', className)} {...rest}>
      <Lines text={words} set={phone} className="bill-phone" />
      <Lines text={words} set={desk} className="bill-desk" />
    </As>
  )
}
/** The lines a headline would break into, for a picture drawn by hand. */
export const linesOf = (text: string, place = 'section') => billLines(text, (PLACES[place] ?? PLACES.section)[0]).map((l) => l.text)

export function Button({ label, href, className, busy, ...rest }: Any) {
  const c = cx('nb-btn', className)
  if (href) return <a className={c} href={href} {...rest}>{label}</a>
  return <button type="button" className={c} aria-disabled={busy || undefined} {...rest}>{label}</button>
}

export function Link({ children, className, ...rest }: Any) {
  return <a className={cx('nb-link', className)} {...rest}>{children}</a>
}

let made = 0
/** A box to type in, with its name above it and, where there is one, its button joined on. */
export function Field({ label, id, action, hint, error, className, ...rest }: Any) {
  const [own] = React.useState(() => 'nb-f' + ++made)
  const me = id ?? own
  const says = [hint && me + '-hint', error && me + '-error'].filter(Boolean).join(' ')
  const box = <input id={me} className="nb-input" aria-invalid={error ? 'true' : undefined} aria-describedby={says || undefined} {...rest} />
  return (
    <div className={className}>
      <label className="nb-label" htmlFor={me}>{label}</label>
      {action ? <div className="nb-join">{box}<button type="submit" className="nb-btn">{action}</button></div> : box}
      {error && <p id={me + '-error'} className="nb-bad" role="alert">{error}</p>}
      {hint && <p id={me + '-hint'} className="nb-hint">{hint}</p>}
    </div>
  )
}

/** The one-line mark. It takes its colours from its sheet: ink alone on a colour, two colours on ink and on cream. */
export function Mark({ width = 305, title = 'Make Your Mind Up', className, ...rest }: Any) {
  return (
    <svg className={cx('nb-mark', className)} viewBox={mark.box} width={width} role={title ? 'img' : undefined} aria-label={title || undefined} aria-hidden={title ? undefined : true} {...rest}>
      {mark.parts.map(([d, t, up]: any, i: number) => <path key={i} d={d} transform={t} fill={up ? undefined : 'currentColor'} />)}
    </svg>
  )
}

/** The top of a page: the mark, the day, and two or three words to press. It is part of the first sheet. */
export function Header({ when, links = [], home = '/', colour = 'butter', width = 305 }: Any) {
  return (
    <header className={SHEETS[colour as keyof typeof SHEETS]}>
      <div className="nb-head">
        <a className="nb-head-home" href={home} aria-label="Make Your Mind Up, home"><Mark width={width} title="" /></a>
        <span className="nb-head-when">{when}</span>
        <nav className="nb-links" aria-label="This page">{links.map((l: Any) => <Link key={l.label} href={l.href}>{l.label}</Link>)}</nav>
      </div>
    </header>
  )
}

/** The foot of a page: a butter sheet that ends on the mark across its full width. */
export function Footer({ line, action, actionHref, links = [], children }: Any) {
  return (
    <footer className="paper paper-butter nb-foot">
      <div className="nb-foot-top"><p>{line}</p>{action && <Button label={action} href={actionHref} />}</div>
      <div className="nb-foot-lines">
        <nav className="nb-links" aria-label="Publication">{links.map((l: Any) => <Link key={l.label} href={l.href}>{l.label}</Link>)}</nav>
        {children}
      </div>
      <Mark />
    </footer>
  )
}

/** Ruled rows: a label on the left, the words on the right. */
export function RuledRow({ rows = [], className }: Any) {
  return (
    <ul className={cx('nb-rows', className)}>
      {rows.map((r: Any, i: number) => (
        <li key={i}>
          <span>{r.label}</span>
          <span>{r.href ? <a className="nb-row-t" href={r.href}>{r.title}</a> : <span className="nb-row-t">{r.title}</span>}{r.note && <span className="nb-row-d">{r.note}</span>}</span>
        </li>
      ))}
    </ul>
  )
}

/** Proof: a real picture in a frame of ink, or exact words with the part that matters on a block. */
export function Evidence({ src, alt, quote, mark: part, source, href, className }: Any) {
  const at = quote && part ? String(quote).indexOf(part) : -1
  return (
    <figure className={cx('nb-proof', className)}>
      {src ? <img className="nb-proof-pic" src={src} alt={alt ?? ''} /> : <blockquote>{at < 0 ? quote : <>{quote.slice(0, at)}<mark>{part}</mark>{quote.slice(at + part.length)}</>}</blockquote>}
      <figcaption>{href ? <Link href={href}>{source}</Link> : source}</figcaption>
    </figure>
  )
}

/** Counted things, one block for each real one. */
export function UnitBars({ rows = [], unit, source, className }: Any) {
  const most = Math.max(1, ...rows.map((r: Any) => r.count)), n = Math.min(60, most)
  return (
    <figure className={cx('nb-units', className)}>
      {rows.map((r: Any) => (
        <div className="nb-units-row" key={r.label}>
          <span className="nb-units-l">{r.label}</span><b>{r.count}</b>
          <span className="nb-units-b" style={{ '--n': n } as any} aria-hidden="true">{Array.from({ length: r.count }, (_, i) => <i key={i} />)}</span>
        </div>
      ))}
      <figcaption>One block is {unit}.{source ? ' ' + source : ''}</figcaption>
    </figure>
  )
}

/** The way to subscribe. It opens Substack's own page, because Substack holds the list. */
export function SignUp({ line = "Brain Food: the week's best in one free email.", label = 'Subscribe', href, note = 'Free. Unsubscribe at any time.', privacy }: Any) {
  return (
    <div className="nb-sign">
      <p className="nb-sign-l">{line}</p>
      <Button label={label} href={href} />
      <p className="nb-sign-n">{note}{privacy && <> <Link href={privacy}>Privacy</Link></>}</p>
    </div>
  )
}
