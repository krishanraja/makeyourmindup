import type { Sector } from './hub'

/** Every picture slot always has a picture (Krish, 2 Dec 2026: "Everything must always have imagery even fallbacks"). When a
 *  story has no image of its own, or its image fails to load, it shows its industry's photograph; anything with no industry
 *  shows the studio. */
export const ROOM_IMAGE: Record<Sector, string> = {
  music: '/hub/headphones.jpg',
  film_tv: '/hub/filmset.jpg',
  gaming: '/hub/esports.jpg',
  sport: '/hub/stadium.jpg',
  publishing_media: '/hub/press.jpg',
  art_design: '/hub/gallery.jpg',
}
/** Every photograph held for an industry, so a page can go through them before it shows one twice. */
export const ROOM_IMAGES: Record<Sector, string[]> = {
  music: ['/hub/headphones.jpg', '/hub/studio.jpg'], film_tv: ['/hub/filmset.jpg', '/hub/tv.jpg'], gaming: ['/hub/esports.jpg'],
  sport: ['/hub/stadium.jpg'], publishing_media: ['/hub/press.jpg'], art_design: ['/hub/gallery.jpg'],
}
export const DEFAULT_IMAGE = '/hub/studio.jpg'
export const roomImage = (sector?: string | null) => (sector && ROOM_IMAGE[sector as Sector]) || DEFAULT_IMAGE
