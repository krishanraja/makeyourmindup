'use client'

import { stored } from '@/components/stored'
import { KEY, read, type Own } from '@/lib/own-answers'

/** The reader's answers, and a way to change them that says whether the browser kept the change. */
export const useOwn = stored<Own>(KEY, read).use
