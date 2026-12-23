import { desks, editionPath, fullDate } from '@/lib/desks'
import type { Room } from '@/lib/hub'

/** Never infer that an unlisted calendar day has an edition. */
export function IssueLinks({ date, dated, next }: { date: string; dated: boolean; next?: string }) {
  return (
    <nav className="issue-links" aria-label="Edition dates">
      <span>{dated ? 'From the archive' : 'Latest available'} · <time dateTime={date}>{fullDate(date)}</time></span>
      {next && <a rel="next" href={editionPath(next)}>Next edition · {fullDate(next)}</a>}
      {dated ? <a href="/">Latest edition</a> : <a href="/editions">Edition archive</a>}
    </nav>
  )
}

export function DeskNote({ room }: { room?: Room }) {
  if (!room || room.story_count > 0) return null
  return (
    <p className="desk-note" role="status">
      No {room.label.toLowerCase().replace('tv', 'TV')} stories in this edition. Showing other industries.{' '}
      <a href={'/' + desks[room.key].slug}>Read recent stories in {room.label}</a>
    </p>
  )
}
