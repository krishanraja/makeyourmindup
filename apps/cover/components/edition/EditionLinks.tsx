import { deskKeys, desks, editionPath, fullDate } from '@/lib/desks'

export function EditionLinks({ date }: { date?: string }) {
  return <nav className="edition-links" aria-label="Site sections">
    {date && <a href={editionPath(date)}>Edition for {fullDate(date)}</a>}
    {deskKeys.map(key => <a key={key} href={'/' + desks[key].slug}>{desks[key].label}</a>)}
    <a href="/numbers">The numbers</a>
    <a href="/saved">Your saves</a>
    <a href="/editions">Edition archive</a>
    <a href="/why">Why us</a>
  </nav>
}
