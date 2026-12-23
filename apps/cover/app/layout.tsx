import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import { CONFIG, SITE } from '@/lib/content'
import './globals.css'

const fraunces = localFont({ src: [
  { path: './fonts/Fraunces-Upright-Variable.woff2', style: 'normal', weight: '100 900' },
], variable: '--font-fraunces', display: 'swap', adjustFontFallback: false })
const mono = localFont({ src: [
  { path: './fonts/DMMono-Regular.woff2', weight: '400' },
  { path: './fonts/DMMono-Medium.woff2', weight: '500' },
], variable: '--font-mono', display: 'swap', adjustFontFallback: false })
const sans = localFont({ src: './fonts/SchibstedGrotesk.woff2', weight: '400 900', variable: '--font-sans', display: 'swap' })
const anton = localFont({ src: './fonts/Anton-Regular.ttf', preload: false, weight: '400', variable: '--font-anton', display: 'swap' })

export const metadata: Metadata = {
  metadataBase: new URL(CONFIG.siteUrl),
  title: SITE.meta.title,
  description: SITE.meta.description,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    url: '/',
    siteName: 'makeyourmindup',
    title: SITE.meta.title,
    description: SITE.meta.description,
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE.meta.title,
    description: SITE.meta.description,
  },
}

// Who publishes this, for search and answer engines. Every value comes from
// content/config.json or the page itself, so nothing here can say more than the
// site already does. The publication is an Organization and nothing here is a
// Person: no node, founder or author names who makes it (the ruling of
// 28 October 2026 in project-documentation/01_MEDIA_KIT.md, Voice). This file
// is on the kill list run, which is why it does not quote that ruling here.
const sameAs = [CONFIG.substackUrl, ...Object.values(CONFIG.platforms).filter((u): u is string => Boolean(u))]
const JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'NewsMediaOrganization',
      '@id': `${CONFIG.siteUrl}/#publication`,
      name: 'Make Your Mind Up',
      alternateName: 'makeyourmindup',
      url: CONFIG.siteUrl,
      logo: `${CONFIG.siteUrl}/icon.png`,
      description: SITE.meta.description,
      sameAs,
    },
    {
      '@type': 'WebSite',
      '@id': `${CONFIG.siteUrl}/#website`,
      name: 'makeyourmindup',
      url: CONFIG.siteUrl,
      inLanguage: 'en-GB',
      publisher: { '@id': `${CONFIG.siteUrl}/#publication` },
    },
  ],
}

export const viewport: Viewport = {
  themeColor: [{ media: '(prefers-color-scheme: light)', color: '#F4EFE4' }, { media: '(prefers-color-scheme: dark)', color: '#070D0B' }],
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" suppressHydrationWarning className={`${anton.variable} ${sans.variable} ${fraunces.variable} ${mono.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "if(matchMedia('(prefers-reduced-motion: no-preference)').matches)document.documentElement.classList.add('motion')" }} />
        <script dangerouslySetInnerHTML={{ __html: "try{var t=localStorage.getItem('mymu-theme');if(/^(light|dark)$/.test(t||'')==0)t=matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme='dark'}" }} />
        {/* The splash plays on the homepage on a reader's first visit of the day (components/Splash.tsx). ?splash forces it. */}
        <script dangerouslySetInnerHTML={{ __html: "try{var q=new URLSearchParams(location.search),d=new Date().toISOString().slice(0,10),seen=localStorage.getItem('mymu-splash')==d;if(location.pathname=='/'&&location.hash==''&&q.has('subscribe')==false&&matchMedia('(prefers-reduced-motion: no-preference)').matches&&(q.has('splash')||(navigator.webdriver||seen?false:true))){document.documentElement.classList.add('splash-on');setTimeout(function(){document.documentElement.classList.remove('splash-on')},2500)}}catch(e){}" }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD).replace(/</g, '\\u003c') }} />
        <link rel="alternate" type="application/rss+xml" title="The Edition" href="/edition/feed.xml" />
        <link rel="alternate" type="application/rss+xml" title="makeyourmindup" href={CONFIG.feedUrl} />
      </head>
      <body>{children}</body>
    </html>
  )
}
