// Answer pieces: one approved piece is one page at /answers/<slug>, made from content/answers.json. The page is the only
// thing this repository ships. Declaring it to answers-engine is the growth engine's job, after scripts/check-answer.mts
// has read the live page (answers-engine docs/VENTURE-CONTRACT.md; growth-makeyourmindup jobs/answer.md).
import raw from '@/content/answers.json'
import { CONFIG } from './content'

export type Answer = {
  slug: string
  /** The reader's question, word for word as answers-engine holds it: other words are another question. */
  question: string
  /** The win kit's query_id, when the piece answers a kit. */
  query_id?: string
  /** The answer, quotable alone. */
  answer: string
  sections: { heading: string; paragraphs: string[] }[]
  /** The published piece every fact comes from. */
  source: { title: string; url: string }
  /** The day Krish approved these words. */
  approved_on: string
}

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const UUID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/
const text = (v: unknown): v is string => typeof v === 'string' && v.trim() === v && v.length > 0
const isDay = (v: unknown): v is string => {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false
  const d = new Date(v + 'T00:00:00Z')
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v
}
const isPiece = (v: unknown) => {
  try {
    const url = new URL(String(v))
    return url.origin === CONFIG.substackUrl && /^\/p\/[a-z0-9-]+$/.test(url.pathname) && !url.search && !url.hash
  } catch { return false }
}

/** Everything wrong with the list, one line each. An unapproved or misshapen piece stops the build. */
export function problems(list: unknown): string[] {
  if (!Array.isArray(list)) return ['content/answers.json must be a list']
  const out: string[] = []
  const slugs = new Set<string>()
  const questions = new Set<string>()
  list.forEach((a, i) => {
    const say = (what: string) => out.push('answer ' + (i + 1) + ': ' + what)
    if (!a || typeof a !== 'object') return say('must be an object')
    if (!text(a.slug) || a.slug.length > 80 || !SLUG.test(a.slug)) say('slug must be lower-case words joined by hyphens')
    else if (slugs.has(a.slug)) say('repeats the slug ' + a.slug)
    slugs.add(a.slug)
    if (!text(a.question) || !a.question.endsWith('?')) say('question must be the reader\'s question, ending in ?')
    else if (questions.has(a.question.toLowerCase())) say('repeats a question that already has a page')
    questions.add(String(a.question).toLowerCase())
    if (a.query_id !== undefined && !(typeof a.query_id === 'string' && UUID.test(a.query_id))) say('query_id must be the kit\'s id')
    if (!text(a.answer) || a.answer.split(/\s+/).length > 60) say('answer must be at most 60 words')
    if (!Array.isArray(a.sections) || !a.sections.length || !a.sections.every((s: Answer['sections'][number]) =>
      text(s?.heading) && Array.isArray(s.paragraphs) && s.paragraphs.length > 0 && s.paragraphs.every(text))) say('needs at least one section with a heading and a paragraph')
    if (!text(a.source?.title) || !isPiece(a.source?.url)) say('source must be a published piece on ' + CONFIG.substackUrl)
    if (!isDay(a.approved_on)) say('approved_on must be the day Krish approved it')
  })
  return out
}

const wrong = problems(raw)
if (wrong.length) throw new Error('content/answers.json: ' + wrong.join('; '))
export const ANSWERS = raw as Answer[]
export const answerPath = (slug: string) => '/answers/' + slug
