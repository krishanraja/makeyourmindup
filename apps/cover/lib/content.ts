import site from '@/content/site.json'
import config from '@/content/config.json'

export type Site = typeof site

export type PlatformKey = 'youtube' | 'instagram' | 'tiktok' | 'x' | 'spotify'
/** A profile the publication keeps that has no tile on the cover. It is still
 * listed in the structured data's sameAs and in llms.txt. */
export type ProfileKey = PlatformKey | 'facebook'


export const SITE = site
type Config = Omit<typeof config, 'platforms'> & {
  platforms: Record<ProfileKey, string | null>
}
export const CONFIG = { ...config as unknown as Config, indexNowKey: '5809d83541444029b40fe4a7abd97333' }

/** Substack's subscribe page accepts ?email= and prefills the field. */
export function subscribeUrl(email?: string) {
  const base = `${CONFIG.substackUrl}/subscribe`
  return email ? `${base}?email=${encodeURIComponent(email)}` : base
}

/** One colour per subchannel, and nothing else uses these. */
// Class names are written out in full so Tailwind can see them.
export const ACCENT: Record<string, { bg: string; text: string; hoverText: string; hex: string }> = {
  mind_the_gap: { bg: 'bg-coral', text: 'text-coral', hoverText: 'group-hover:text-coral', hex: '#FF6A4D' },
  follow_the_money: { bg: 'bg-butter', text: 'text-butter', hoverText: 'group-hover:text-butter', hex: '#FFD84D' },
  under_the_hood: { bg: 'bg-lilac', text: 'text-lilac', hoverText: 'group-hover:text-lilac', hex: '#B7A6FF' },
}
