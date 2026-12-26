import type { MetadataRoute } from 'next'
import { SITE } from '@/lib/content'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Make Your Mind Up',
    short_name: 'makeyourmindup',
    description: SITE.meta.description,
    start_url: '/',
    display: 'browser',
    background_color: '#FFD84D',
    theme_color: '#FFD84D',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon.png', sizes: '512x512', type: 'image/png' },
    ],
  }
}
