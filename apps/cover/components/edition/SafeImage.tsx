'use client'

import Image, { type ImageProps } from 'next/image'
import React, { useState } from 'react'
import { DEFAULT_IMAGE } from '@/lib/room-images'
import { roomSrcSet } from '@/lib/room-photos'

/** Keep the original JPEG available if a house variant fails or AVIF is unsupported. */
export function SafeImage({ fallback = DEFAULT_IMAGE, src, unoptimized, ...rest }: ImageProps & { fallback?: string }) {
  const [failed, setFailed] = useState(false)
  const [original, setOriginal] = useState(false)
  const use = failed ? fallback : src
  const alt = failed ? '' : rest.alt
  const sources = roomSrcSet(use)
  if (sources) {
    // Browsers select the source inside picture. A preload of the JPEG would download both.
    function recover() {
      if (!original) setOriginal(true)
      else if (!failed && use !== fallback) {
        setOriginal(false)
        setFailed(true)
      }
    }
    return (
      <picture style={{ display: 'contents' }}>
        {/* A source must not take a grid cell beside the piece title. */}
        {!original && <source type="image/avif" style={{ display: 'none' }} srcSet={sources} sizes={rest.sizes} />}
        <Image {...rest} src={use} alt={alt} data-fallback={failed || undefined}
          priority={false} loading={rest.priority ? 'eager' : rest.loading}
          fetchPriority={rest.priority ? 'high' : rest.fetchPriority}
          unoptimized onError={recover} />
      </picture>
    )
  }
  return <Image {...rest} src={use} alt={alt} data-fallback={failed || undefined} unoptimized={failed ? false : unoptimized} onError={() => !failed && setFailed(true)} />
}
