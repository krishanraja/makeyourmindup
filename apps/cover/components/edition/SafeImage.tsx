'use client'

import Image, { type ImageProps } from 'next/image'
import { useState } from 'react'
import { DEFAULT_IMAGE } from '@/lib/room-images'

/** next/image that never leaves an empty slot: a picture that fails to load is swapped for the fallback. */
export function SafeImage({ fallback = DEFAULT_IMAGE, src, unoptimized, ...rest }: ImageProps & { fallback?: string }) {
  const [failed, setFailed] = useState(false)
  const use = failed ? fallback : src
  return <Image {...rest} src={use} unoptimized={failed ? false : unoptimized} onError={() => !failed && setFailed(true)} />
}
