// Whether a reader can open a Brain of their own in CTRL today. CTRL says so itself, in the public facts file it already
// publishes, so the site needs no switch: the day CTRL opens to readers the site offers it, and the day it closes the
// site stops. A file that cannot be read, or that says nothing about readers, is a closed door.
import { cache } from 'react'

export const BRAIN_START = 'https://ctrl.mindmake.co/start'
const FACTS = 'https://ctrl.mindmake.co/.well-known/product.json'

export function doorOpen(facts: unknown): boolean {
  const readers = (facts as { readers?: { open?: unknown; start?: unknown } } | null)?.readers
  return readers?.open === true && readers.start === BRAIN_START
}
export const brainOpen = cache(async (): Promise<boolean> => {
  try {
    const res = await fetch(process.env.BRAIN_FACTS_URL || FACTS, { next: { revalidate: 900 }, headers: { accept: 'application/json' }, signal: AbortSignal.timeout(2500) })
    return res.ok && doorOpen(await res.json())
  } catch { return false }
})
