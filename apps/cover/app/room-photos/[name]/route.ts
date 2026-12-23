import { join } from 'node:path'
import sharp from 'sharp'
import { roomPhotos } from '@/lib/room-photos'

export const dynamic = 'force-static'
export const dynamicParams = false
export const generateStaticParams = () => roomPhotos.map(({ name }) => ({ name }))

/** Render only the approved local photographs at build time. A cancelled page load
 * should never make the next reader wait for an in-flight image conversion. */
export async function GET(_req: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params
  const photo = roomPhotos.find(p => p.name === name)
  if (!photo) return new Response(null, { status: 404 })
  const image = await sharp(join(process.cwd(), 'public', photo.src))
    .rotate()
    .resize({ width: photo.width, withoutEnlargement: true })
    // Match Next's AVIF conversion at the normal quality of 75.
    .avif({ quality: Math.round(75 * 50 / 80), effort: 3 })
    .toBuffer()
  return new Response(new Uint8Array(image), { headers: { 'Content-Type': 'image/avif' } })
}
