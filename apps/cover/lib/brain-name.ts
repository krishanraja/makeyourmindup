import door from '@/content/brain-door.md'

/** Whose site a reader's own Brain is on. The name lives in content/brain-door.md and nowhere else, because that file is
 *  the only one the kill list lets hold it: no piece, headline or email may (Krish, 2026-12-27). Copy writes {brain}. */
const found = /^name:\s*(.+)$/m.exec(door)
if (!found) throw new Error('content/brain-door.md has no name line')
export const BRAIN_NAME = found[1].trim()
