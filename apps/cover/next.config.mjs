const cardAssets = ['./app/fonts/Anton-Regular.ttf', './app/fonts/EpundaSlab-*.ttf', './public/hub/**/*.jpg', './public/hub/wordmark*.svg']

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: { remotePatterns: [{ protocol: 'https', hostname: 'upload.wikimedia.org' }], formats: ['image/avif', 'image/webp'] },
  outputFileTracingIncludes: {
    '/members/files/[piece]/[file]': ['./members-files/**/*'],
    '/**/opengraph-image': cardAssets,
    '/opengraph-image': cardAssets,
    '/twitter-image': cardAssets,
  },
  // Every page's Markdown copy sits at its own path with .md on the end (app/md/[...path]/route.ts). These rewrites run
  // after the files and before the dynamic routes, so /why.md never reaches the [desk] page.
  async rewrites() {
    return [{ source: '/:path(.+)\\.md', destination: '/md/:path' }]
  },
  webpack(config) {
    config.module.rules.push({ test: /\.md$/, type: 'asset/source' })
    return config
  },
}
export default nextConfig
