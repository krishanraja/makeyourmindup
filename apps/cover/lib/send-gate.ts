// Which pull requests the send gate holds (the brain-food-sent job in .github/workflows/check.yml). Ship before build: while Brain Food is
// not sending, a pull request that builds a reader feature shows red. The gate is scoped to a named list of feature
// files, never whole folders, so repair builds (the counter, honest copy, this gate) are never blocked by it. There is
// no label or other bypass: the one way to turn a held pull request green is to send Brain Food.
//
// Paths are from the repository root, as `git diff --name-only` prints them.

/** The feature files, as GitHub path patterns: a literal path, or a folder followed by /** for everything under it. */
export const FEATURE_FILES = [
  // What a reader saves, and the way from there to a Brain of their own.
  'apps/cover/components/saves/**',
  'apps/cover/lib/saves.ts',
  'apps/cover/lib/kept.ts',
  'apps/cover/lib/brain-door.ts',
  'apps/cover/app/saved/**',
  'apps/cover/app/api/kept/**',
  'apps/cover/app/q/**',
  // A reader's own answers (Krish, 27 Dec 2026: to be built, and switched off until Brain Food has been sent).
  'apps/cover/lib/own-answers.ts',
  'apps/cover/components/own/**',
  'apps/cover/app/your-answers/**',
  'apps/cover/app/[desk]/feed.xml/**',
  // Where Ask and Listen live. They are mounted nowhere today; a mount anywhere is caught by MOUNT below.
  'apps/cover/components/edition/Reading.tsx',
] as const

/** A line that mounts Ask or Listen in a page or component. */
export const MOUNT = /<(Ask|Listen)\b/
const MOUNT_FILES = /^apps\/cover\/(app|components)\/.+\.tsx$/

export function matches(pattern: string, file: string): boolean {
  if (pattern.endsWith('/**')) return file.startsWith(pattern.slice(0, -2))
  return file === pattern
}

export type Diff = {
  /** Every changed path. */
  files: string[]
  /** Added lines by path, as `git diff -U0` prints them without the leading +. */
  added?: Record<string, string[]>
}

/** Whether a diff builds a feature the gate holds, and which paths say so. */
export function gated(diff: Diff): { gated: boolean; why: string[] } {
  const why = diff.files.filter((f) => FEATURE_FILES.some((p) => matches(p, f)))
  for (const [file, lines] of Object.entries(diff.added ?? {})) {
    if (MOUNT_FILES.test(file) && lines.some((l) => MOUNT.test(l)) && !why.includes(file)) why.push(`${file} (mounts Ask or Listen)`)
  }
  return { gated: why.length > 0, why }
}

/** Added lines by path from the text of `git diff -U0`. */
export function addedLines(patch: string): Record<string, string[]> {
  const out: Record<string, string[]> = {}
  let file: string | null = null
  for (const line of patch.split('\n')) {
    if (line.startsWith('+++ ')) {
      const path = line.slice(4).trim()
      file = path === '/dev/null' ? null : path.replace(/^b\//, '')
      if (file) out[file] ??= []
    } else if (file && line.startsWith('+')) {
      out[file].push(line.slice(1))
    }
  }
  return out
}
