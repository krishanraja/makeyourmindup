import React from 'react'
import type { Snapshot } from '@/lib/hub'
import { HeadlineSheet, ShareSheet, ToolSheet, type PictureData } from '../pictures/Pictures'

/** The picture after each of today's stories, in this order. */
export function Between({ i, place, pictures, rooms }: { i: number; place: 'desk' | 'phone'; pictures: PictureData; rooms: Snapshot['subsectors'] }) {
  if (i === 0) return <HeadlineSheet data={pictures.headlines} rooms={rooms} place={place} most={place === 'phone' ? 8 : 14} more />
  if (i === 1) return <ToolSheet tools={pictures.tools} place={place} more />
  return i === 2 ? <ShareSheet shares={pictures.shares} place={place} more /> : null
}
