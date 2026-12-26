import React from 'react'
import { SafeImage } from './SafeImage'
import type { HubImage, Item, Snapshot } from '@/lib/hub'

export function Picture({
  src,
  alt = '',
  large = false,
  priority = false,
  fallback,
}: {
  src: string
  alt?: string
  large?: boolean
  priority?: boolean
  /** Shown if src fails to load; the studio photograph when none is given. */
  fallback?: string
}) {
  // Stills and publication covers can arrive from the producer's own CDN.
  // House pictures have static sizes. Keep the image service for other local files and Commons.
  const remote = src.startsWith('https://')
  return (
    <SafeImage
      key={src}
      fallback={fallback}
      src={src}
      alt={alt}
      width={large ? 1440 : 640}
      height={large ? 900 : 420}
      sizes={large ? '(max-width: 860px) 100vw, 60vw' : '(max-width: 860px) 90vw, 35vw'}
      priority={priority}
      unoptimized={remote && new URL(src).hostname !== 'upload.wikimedia.org'}
    />
  )
}

export function dateOf(date: string) {
  const partial = date.length === 7
  return new Intl.DateTimeFormat('en-GB', {
    month: 'short',
    ...(partial ? { year: 'numeric' } : { day: 'numeric' }),
    timeZone: 'UTC',
  }).format(new Date(partial ? date + '-01' : date))
}
export function Percent({ value, className = '' }: { value: number | null; className?: string }) {
  return (
    <span className={className + ' ' + (value === null ? '' : value >= 0 ? 'up' : 'down')}>
      {value === null ? 'n/a' : (value >= 0 ? '+' : '−') + Math.abs(value).toFixed(2) + '%'}
    </span>
  )
}
export function Source({ n, snapshot }: { n: Item; snapshot: Snapshot }) {
  return (
    <p className="prov">
      {n.tickers
        .filter((k) => snapshot.ticker.stocks[k])
        .map((k) => (
          <span className="tk" key={k}>
            {k} <Percent value={snapshot.ticker.stocks[k].day_pct} />
          </span>
        ))}
      {n.tickers.some((k) => snapshot.ticker.stocks[k]) && <br />}
      <a href={n.url} target="_blank" rel="noopener">
        {n.source}
      </a>{' '}
      · <time dateTime={n.date}>{dateOf(n.date)}</time>
    </p>
  )
}
export function Note({ label, text, big }: { label: string; text: string; big?: boolean }) {
  return (
    <div className={'note' + (big ? ' big' : '')}>
      <span className="note-k">
        <svg className="dm" viewBox="12 17 88 86" aria-hidden="true">
          <path d="M50 17a38 38 0 0 0 0 76z" fill="currentColor" />
          <path d="M62 27a38 38 0 0 1 0 76z" fill="#7EF0C0" />
        </svg>
        <span>{label}</span>
      </span>
      <p>{text}</p>
    </div>
  )
}
export function Credit({ photo }: { photo: HubImage }) {
  if (!photo.credit) return null
  return (
    <p className="credit">
      {photo.file_page ? (
        <a href={photo.file_page} target="_blank" rel="noopener">
          {photo.credit}
        </a>
      ) : (
        photo.credit
      )}
    </p>
  )
}
