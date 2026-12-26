/**
 * A change list as the page it came from wrote it ("New: A | B Removed: C") reads as a wall of words in one paragraph.
 * This sets it out as it is: each "New:" or "Removed:" beside its own items, one item to a line. Every word that
 * arrived is kept, in order; only the bars between items become line breaks. An ordinary sentence comes back as one
 * line with no label. Used by Big tech moves (components/edition/BigMoves.tsx).
 */
export function changeList(dek: string): { label: string; lines: string[] }[] {
  const groups: { label: string; lines: string[] }[] = []
  const parts = dek.split(/\b(New:|Removed:)\s*/)
  for (let i = 0; i < parts.length; i++) {
    const label = i % 2 ? parts[i] : ''
    const text = i % 2 ? parts[++i] ?? '' : parts[i]
    const lines = text.split(/\s+\|\s+/).map((line) => line.trim()).filter(Boolean)
    if (label || lines.length) groups.push({ label, lines })
  }
  return groups
}
