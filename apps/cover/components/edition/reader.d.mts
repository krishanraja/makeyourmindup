import type { MagazineIssue, printRules } from '@/lib/magazine'
import type { Saveable } from '@/lib/saves'
export interface Reader {
  go(action: string, focus?: string): void
  suspend(value: boolean): void
  refresh(): void
  destroy(): void
}
export function mountReader(root: HTMLElement, issue: MagazineIssue, rules: typeof printRules, actions: {
  toggle(it: Saveable): boolean
  kept(it: Saveable): boolean
  carry(): { ids: string[]; href: string }
  open(value: 'menu' | 'more' | 'subscribe' | 'failed'): void
  fallback(): void
}): Reader
