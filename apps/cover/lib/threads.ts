// Which earlier questions a new story comes back to, worked out from the publication's own stories and nothing else.
//
// It is plain counting, with no model: two stories are close when they share the words that few other stories use. The
// lines below were set by reading every pair in the 170 stories of 1 to 26 December 2026, and cutting where the pairs
// stopped making sense to a person. Names are left out of the words, or every story about one company would look alike.
const COMMON = new Set(('a an and are as at be been before being but by can could did do does doing for from had has have how if in into is it its itself just more most ' +
  'much no nor not of off on once one only or other our out over own rather same should so some such than that the their them then there these they this those through to too ' +
  'under until up was we were what when where which who whom why will with would you your new say said says after about against between during while also still may might must').split(' '))
const stem = (word: string) => {
  for (const end of ['ations', 'ation', 'ings', 'ing', 'ers', 'er', 'ed', 'es', 's', 'ly']) if (word.endsWith(end) && word.length - end.length >= 4) return word.slice(0, -end.length)
  return word
}
export const wordsOf = (text: string) => new Set((text.toLowerCase().replace(/[’']s\b/g, '').match(/[a-z][a-z'-]{2,}/g) ?? []).filter(w => !COMMON.has(w)).map(stem))

export type Asked = { id: string; day: string; room: string; companies: Iterable<string>; names: string[]; text: string; question: string }

/** The most earlier questions one story can come back to. */
export const MOST = 5
const SAME_COMPANY = 0.15, NO_COMPANY = 0.21, SHARED_WORDS = 5, QUESTIONS = 0.3

/** For each story, the earlier ones it comes back to, closest first. */
export function threads(stories: Asked[]): Map<string, string[]> {
  const rows = stories.map(s => {
    const asks = wordsOf(s.question), all = wordsOf(s.text + ' ' + s.question)
    for (const name of s.names) for (const w of wordsOf(name)) all.delete(w)
    return { id: s.id, day: s.day, room: s.room, companies: new Set(s.companies), all, asks }
  })
  /** How alike two stories are by one set of words, from 0 to 1, where a word every story uses counts for nothing. It
   *  goes from each word to the stories that hold it, so a year of stories costs little more than a month of them. */
  const likeness = (set: 'all' | 'asks') => {
    const holders = new Map<string, number[]>()
    rows.forEach((r, i) => { for (const w of r[set]) { const at = holders.get(w); if (at) at.push(i); else holders.set(w, [i]) } })
    const weight = new Map([...holders].map(([w, at]) => [w, Math.log(rows.length / at.length)]))
    const size = rows.map(r => { let sum = 0; for (const w of r[set]) sum += weight.get(w)!; return sum })
    return (b: number) => {
      const sum = new Float64Array(rows.length), count = new Uint16Array(rows.length)
      for (const w of rows[b][set]) for (const a of holders.get(w)!) { sum[a] += weight.get(w)!; count[a]++ }
      return { score: (a: number) => sum[a] / (Math.sqrt(size[a] * size[b]) || 1), count: (a: number) => count[a] }
    }
  }
  const byStory = likeness('all'), byQuestion = likeness('asks')
  const out = new Map<string, string[]>()
  rows.forEach((later, b) => {
    const story = byStory(b), question = byQuestion(b), near: { id: string; score: number }[] = []
    rows.forEach((from, a) => {
      if (from.day >= later.day || !story.count(a)) return
      const whole = story.score(a), company = [...from.companies].some(c => later.companies.has(c))
      const asks = company || from.room === later.room ? question.score(a) : 0
      if ((company && whole >= SAME_COMPANY) || (whole >= NO_COMPANY && story.count(a) >= SHARED_WORDS) || asks >= QUESTIONS) near.push({ id: from.id, score: Math.max(whole, asks) })
    })
    if (near.length) out.set(later.id, near.sort((x, y) => y.score - x.score).slice(0, MOST).map(n => n.id))
  })
  return out
}
