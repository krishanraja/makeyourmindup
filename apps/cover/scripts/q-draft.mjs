// The weekly LinkedIn draft for the week's question card (lib/q.ts linkedinDraft): words Krish posts himself, from his
// own account. Nothing here posts, sends or schedules; it only reads Substack's public archive and prints.
//
//   npm run q-draft -- --date 2026-12-12     the week up to that Saturday, read live
//
// It drafts only from a question Brain Food actually asked that week. With none, it prints NO DRAFT and exits 2.
import * as q from '../lib/q.ts'

// lib/q.ts loads as CommonJS here (this package is not type: module), so its exports arrive on default.
const { dayOf, linkedinDraft, readBrainFood, weekQuestion } = q.default ?? q

const args = process.argv.slice(2)
const i = args.indexOf('--date')
const week = i === -1 ? dayOf(new Date()) : args[i + 1]
const bf = await readBrainFood(week)
const draft = linkedinDraft(weekQuestion(bf, []), week)
if (!draft) {
  console.error(`NO DRAFT: no Brain Food question could be read for the week up to ${week}.`)
  process.exit(2)
}
console.log('POST\n\n' + draft.post + '\n\nFIRST COMMENT\n\n' + draft.comment)
