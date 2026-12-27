'use client'

import { stored } from '@/components/stored'
import { readSaves, SAVES_KEY, type Saved } from '@/lib/saves'

const saves = stored<Saved>(SAVES_KEY, readSaves)
/** What the reader saved, and a way to change it that says whether the browser kept the change. */
export const useSaves = saves.use
export const { change: changeSaves, list: savesNow } = saves
