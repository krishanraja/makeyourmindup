import site from '@/content/site.json'

// The one test of whether a Substack post is Brain Food, the Saturday email (growth-makeyourmindup jobs/edition.md,
// step 3: its title opens "Brain Food: "). In a file of its own because two readers need it and one imports the
// other: lib/sending.ts (is Brain Food sending?) and lib/rss.ts (the newsstand, which shows pieces and never the email).

export const BRAIN_FOOD_PREFIX = 'Brain Food: '

export const isBrainFood = (title: string | null | undefined) => (title || '').startsWith(BRAIN_FOOD_PREFIX)

/** One offer everywhere. A missing status must never imply a scheduled issue. */
export function offer(sending = false) {
  const b = site.brainFood
  return {
    when: sending ? b.when : b.whenWaiting,
    sheet: sending ? b.sheet : b.sheetWaiting,
    glance: sending ? b.glance : b.glanceWaiting,
  }
}
