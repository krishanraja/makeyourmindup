import React from 'react'
import { DEFAULT_IMAGE } from '@/lib/room-images'
import { pieceKey, type Piece, type Voice } from '@/lib/hub'
import { COPY } from '@/lib/pictures'
import { ofPiece } from '@/lib/saves'
import { Picture } from '../edition/Story'
import { Save } from '../saves/Save'
import { Sheet, type Place } from './Sheet'

const day = (d: string) => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', timeZone: 'Europe/London' }).format(new Date(d))
const SAID = { youtube: 'YouTube', reddit: 'Reddit' } as const

/** The publication's own pieces as their covers, each to read or to watch, and the comment most people agreed with on
 *  one of these subjects, word for word. */
export function PieceSheet({ pieces, voices, place }: { pieces: Piece[]; voices: Record<string, Voice[]>; place: Place }) {
  const c = COPY.pieces
  if (pieces.length < 2) return null
  const said = pieces.flatMap(p => voices[pieceKey(p.link)] ?? []).filter(v => (v.likes ?? 0) >= 100 && v.text.length <= 220).sort((a, b) => (b.likes ?? 0) - (a.likes ?? 0))[0]
  return <Sheet id="pi-pieces" kind="pieces" paper="lilac" place={place} title={c.title} more={{ href: 'https://home.makeyourmindup.ai/archive', text: c.more }}>
    <ul className="pw-list">{pieces.map(p => <li key={p.link}>
      <a className="pw-cover" href={p.link}><Picture src={p.image || DEFAULT_IMAGE} /></a>
      <h3><a href={p.link}>{p.title}</a></h3>
      <p><time dateTime={p.date}>{day(p.date)}</time> {p.video && <a href={p.video.url} rel="noopener">{c.watch}<span className="sr">: {p.title}</span></a>}</p>
      <Save it={ofPiece(p)} place="piece" />
    </li>)}</ul>
    {said && <figure className="pw-said">
      <p className="pw-likes"><b>{said.likes!.toLocaleString('en-GB')}</b> <span>{c.likes}</span></p>
      <blockquote cite={said.url}><p>{said.text}</p></blockquote>
      <figcaption>{said.author} on <a href={said.url} rel="noopener">{SAID[said.platform]}</a></figcaption>
    </figure>}
  </Sheet>
}
