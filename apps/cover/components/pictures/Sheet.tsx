import React, { type ReactNode } from 'react'
import { BILL } from '@/lib/bill'
import { Bill, BillTitle } from '../Bill'
import './pictures.css'

/** Where a picture stands: on the computer's front page, on the phone's, or on a page of its own. */
export type Place = 'desk' | 'phone' | 'page'

/** A full-width sheet that holds one picture: its headline, the line that says what is counted, and the picture. */
export function Sheet({ id, paper, place, title, label, dek, note, more, kind, children }: { id: string; paper: 'cream' | 'butter' | 'mint' | 'lilac' | 'coral' | 'ink'; place: Place; /** Left out where the page's own title already says it. */ title?: string; label?: string; dek?: ReactNode; /** What the figures leave out. */ note?: ReactNode; more?: { href: string; text: string }; kind: string; children: ReactNode }) {
  return <section className={'pi pi-' + place + ' pi-' + kind + ' paper paper-' + paper} {...(title ? { 'aria-labelledby': id + '-' + place } : { 'aria-label': label })}>
    {title && <h2 id={id + '-' + place} className="pi-h">{place === 'page' ? <BillTitle text={title} set={BILL.sectionPhone} desk={BILL.section} /> : <Bill text={title} set={place === 'phone' ? BILL.sectionPhone : BILL.section} />}</h2>}
    {dek && <p className="pi-dek">{dek}</p>}
    <div className="pi-body">{children}</div>
    {note && <p className="pi-note">{note}</p>}
    {more && <p className="pi-more"><a href={more.href}>{more.text}</a></p>}
  </section>
}
