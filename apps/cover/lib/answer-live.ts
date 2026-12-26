// Whether an answer page may be declared shipped (answers-engine docs/VENTURE-CONTRACT.md, section 3). Pure, so it is
// tested without a network; scripts/check-answer.mts does the reading.
import { answerPath, type Answer } from './answers'
import { absolute } from './discovery'
import { parse, visibleText } from './markdown'

export type Reading = { status: number; robotsHeader: string | null; html: string; robotsTxt: string }

/** Whether robots.txt lets every agent read the path. Any group's matching disallow counts, since any of them may cite us. */
export function robotsAllow(robotsTxt: string, path: string) {
  return !robotsTxt.split(/\r?\n/).some(line => {
    const rule = /^\s*disallow:\s*(\S+)/i.exec(line)?.[1]
    return !!rule && path.startsWith(rule.replace(/\*.*$/, ''))
  })
}

/** Why the page may not be declared yet, one line each; none when it may. */
export function notReady(a: Answer, r: Reading): string[] {
  const out: string[] = []
  const squash = (s: string) => s.replace(/\s+/g, ' ').trim()
  const words = visibleText([parse(r.html)])
  const metas = r.html.match(/<meta\b[^>]*>/gi) || []
  const links = r.html.match(/<link\b[^>]*>/gi) || []
  if (r.status !== 200) out.push('the page answered ' + r.status + ', not 200')
  if (!robotsAllow(r.robotsTxt, answerPath(a.slug))) out.push('robots.txt does not allow it')
  if (/noindex|\bnone\b/i.test(r.robotsHeader || '') || metas.some(m => /name=["'](?:robots|googlebot)["']/i.test(m) && /noindex|\bnone\b/i.test(m))) out.push('it is marked noindex')
  if (!links.some(l => /rel=["']canonical["']/i.test(l) && l.includes('"' + absolute(answerPath(a.slug)) + '"'))) out.push('it does not name itself as canonical')
  if (!words.includes(squash(a.question)) || !words.includes(squash(a.answer))) out.push('it does not carry the approved question and answer')
  return out
}

const MOMENT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})$/

/** The entry for growth-makeyourmindup's config/ai-answer-questions.json, in the shape its engine reads, or null when the moment the page went live is missing, malformed or in the future. */
export function declaration(a: Answer, liveAt: string | undefined, now: Date) {
  const at = liveAt && MOMENT.test(liveAt) ? new Date(liveAt) : null
  if (!at || Number.isNaN(at.getTime()) || at > now || at.toISOString().slice(0, 10) < a.approved_on) return null
  return { question: a.question, ...(a.query_id && { query_id: a.query_id }), shipped: { url: absolute(answerPath(a.slug)), shipped_at: at.toISOString().replace('.000Z', 'Z') } }
}
