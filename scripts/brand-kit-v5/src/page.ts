// Sets every <h1 data-bill="opening">words</h1> on a plain page. The same setter as the website.
// Places: opening, story, story-wide, section, question, closing. Run billAll() again after changing the words.
import { BILL, billGap, billLines, CAP, type BillSetting } from '@/lib/bill'

const PLACES: Record<string, [BillSetting, BillSetting]> = {
  opening: [BILL.opening, BILL.openingPhone], story: [BILL.story, BILL.storyPhone], 'story-wide': [BILL.storyWide, BILL.storyPhone],
  section: [BILL.section, BILL.sectionPhone], question: [BILL.question, BILL.questionPhone], closing: [BILL.closing, BILL.closingPhone],
}
function stack(text: string, set: BillSetting, name: string) {
  const lines = billLines(text, set), box = document.createElement('span')
  box.className = 'bill ' + name
  box.style.setProperty('--bill-max', ((100 * set.maxCap) / CAP / set.width).toFixed(3))
  box.style.setProperty('--bill-gap', ((100 * billGap(lines, set)) / set.width).toFixed(3))
  lines.forEach((l, i) => {
    if (i && !l.tight) box.append(' ')
    const s = document.createElement('span')
    s.className = 'bill-l'; s.textContent = l.text
    s.style.setProperty('--w', l.w.toFixed(4)); s.style.setProperty('--l', l.l.toFixed(4))
    box.append(s)
  })
  return box
}
function billAll(root: ParentNode = document) {
  root.querySelectorAll<HTMLElement>('[data-bill]').forEach((el) => {
    // The words are kept, so setting the same headline twice never doubles it.
    const words = el.dataset.words ?? (el.textContent ?? '').trim().replace(/\s+/g, ' ')
    const [desk, phone] = PLACES[el.dataset.bill || 'section'] ?? PLACES.section
    el.dataset.words = words
    el.classList.add('nb-bill')
    el.replaceChildren(stack(words, phone, 'bill-phone'), stack(words, desk, 'bill-desk'))
  })
}
;(window as any).billAll = billAll
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => billAll()); else billAll()
