import { DEFAULT_IMAGE, ROOM_IMAGE } from './room-images'

/** The house JPEGs are all 1,024 px wide. Build just these sizes, once per release. */
const widths = [384, 640, 750, 828, 1024]
const sources = new Set([...Object.values(ROOM_IMAGE), DEFAULT_IMAGE])

export const roomPhotos = [...sources].flatMap(src =>
  widths.map(width => ({
    src, width, name: src.slice('/hub/'.length, -'.jpg'.length) + '-' + width + '.avif',
  }))
)

export function roomSrcSet(src: unknown) {
  if (typeof src !== 'string' || !sources.has(src)) return
  return roomPhotos.filter(photo => photo.src === src)
    .map(photo => `/room-photos/${photo.name} ${photo.width}w`).join(', ')
}
