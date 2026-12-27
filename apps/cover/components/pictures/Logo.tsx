import React from 'react'
import { logoFile } from '@/lib/logos'

/** Shorter names for the places where only a word or two fits. */
const SHORT: Record<string, string> = { reservoir: 'Reservoir', 'new-york-times': 'NY Times', 'manchester-united': 'Man United' }
/** A company's own logo, exactly as the company draws it, or its name in the headline face where no file is held. The
 *  name always stands beside it in words, so it is never read out. */
export function Logo({ of, name }: { of: string; name: string }) {
  const own = logoFile(of)
  return <span className="pi-logo" aria-hidden="true">{own
    ? <img data-ink={own.ink || undefined} src={'/logos/' + own.file} width={own.w} height={own.h} alt="" loading="lazy" decoding="async" />
    : <b>{SHORT[of] ?? name}</b>}</span>
}
