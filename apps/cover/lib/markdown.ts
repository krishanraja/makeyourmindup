// The Markdown copy of a page, for answer engines and agents (the ruling of 15 Dec 2026: Markdown copies carrying the
// same words as the live page). It is made mechanically from the HTML the site serves to people: the text of the page's
// <main>, in the order it appears, with headings, lists, links and tables marked up. It writes no words of its own, and
// nothing in it is shown only to bots. The one thing it leaves out is what a reader never sees as text: scripts, styles,
// images, icons, form fields and anything marked hidden or aria-hidden.
import { ANSWERS, answerPath } from './answers'
import { deskKeys, desks } from './desks'
export { markdownPath } from './discovery'
import { isEditionDate } from './hub'

/** The pages that have a Markdown copy: every page in the sitemap. An edition is /edition/<date>. */
export const MARKDOWN_PAGES = ['/', ...deskKeys.map(k => '/' + desks[k].slug), '/creative-24', '/editions', '/why', ...ANSWERS.map(a => answerPath(a.slug)), '/terms', '/privacy']

/** The page a Markdown path mirrors, or null when it has none. `/index.md` is the home page. */
export function pageFor(mdPath: string): string | null {
  if (!mdPath.endsWith('.md')) return null
  const page = mdPath.slice(0, -3)
  if (page === '/index') return '/'
  if (MARKDOWN_PAGES.includes(page)) return page
  const date = /^\/edition\/(.+)$/.exec(page)?.[1]
  return date && isEditionDate(date) ? page : null
}

type Node = { tag: string; attrs: Record<string, string>; children: (Node | string)[] }

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'])
const RAW = new Set(['script', 'style', 'textarea', 'title'])
/** Never text a reader sees on the page. */
const SKIP = new Set(['head', 'script', 'style', 'template', 'noscript', 'svg', 'img', 'picture', 'video', 'audio', 'canvas', 'iframe', 'select', 'textarea', 'input', 'title', 'meta', 'link'])
const BLOCK = new Set(['address', 'article', 'caption', 'aside', 'blockquote', 'body', 'dd', 'details', 'dialog', 'div', 'dl', 'dt', 'fieldset', 'figcaption',
  'figure', 'footer', 'form', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'header', 'hgroup', 'hr', 'html', 'li', 'main', 'nav', 'ol', 'p', 'pre',
  'section', 'summary', 'table', 'tbody', 'thead', 'tfoot', 'tr', 'ul'])

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', hellip: '…', middot: '·', copy: '©' }
export const decode = (s: string) => s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) =>
  e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)) : ENTITIES[e.toLowerCase()] ?? m)

/** A forgiving HTML parser: enough for the markup React writes, which always closes what it opens. */
export function parse(html: string): Node {
  const root: Node = { tag: '#root', attrs: {}, children: [] }
  const stack = [root]
  const token = /<!--[\s\S]*?-->|<!doctype[^>]*>|<\/([a-zA-Z][\w:-]*)\s*>|<([a-zA-Z][\w:-]*)((?:\s+[^\s=/>]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*(\/?)>|[^<]+|</gi
  let m: RegExpExecArray | null
  while ((m = token.exec(html))) {
    const top = stack[stack.length - 1]
    if (m[1]) {
      const name = m[1].toLowerCase()
      const at = stack.map(n => n.tag).lastIndexOf(name)
      if (at > 0) stack.length = at
    } else if (m[2]) {
      const tag = m[2].toLowerCase()
      const attrs: Record<string, string> = {}
      for (const a of m[3].matchAll(/([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) attrs[a[1].toLowerCase()] = decode(a[2] ?? a[3] ?? a[4] ?? '')
      const node: Node = { tag, attrs, children: [] }
      top.children.push(node)
      if (RAW.has(tag)) {
        const close = html.toLowerCase().indexOf('</' + tag, token.lastIndex)
        const end = close < 0 ? html.length : close
        node.children.push(html.slice(token.lastIndex, end))
        token.lastIndex = end
      } else if (!VOID.has(tag) && !m[4]) stack.push(node)
    } else if (!m[0].startsWith('<!')) top.children.push(decode(m[0]))
  }
  return root
}

const hidden = (n: Node) => SKIP.has(n.tag) || 'hidden' in n.attrs || n.attrs['aria-hidden'] === 'true'

function find(n: Node, tag: string, out: Node[] = []): Node[] {
  for (const c of n.children) if (typeof c !== 'string' && !hidden(c)) {
    if (c.tag === tag) out.push(c)
    else find(c, tag, out)
  }
  return out
}

/** The part of the page a reader reads: its <main>, or the body when there is none. The home page carries two layouts
 * of the same edition, the phone one first and the desktop one last, and CSS shows one of them; the copy follows the
 * desktop one, the last. */
export function readable(html: string): Node[] {
  const root = parse(html)
  const mains = find(root, 'main')
  return mains.length ? mains.slice(-1) : find(root, 'body')
}

/** The text a reader sees in a node, in order, with nothing added. */
export function visibleText(nodes: Node[]): string {
  const walk = (n: Node | string): string => {
    if (typeof n === 'string') return n
    if (hidden(n)) return ''
    const inner = n.children.map(walk).join('')
    return BLOCK.has(n.tag) || ['br', 'td', 'th'].includes(n.tag) ? ' ' + inner + ' ' : inner
  }
  return nodes.map(walk).join(' ').replace(/\s+/g, ' ').trim()
}

const squash = (s: string) => s.replace(/\s+/g, ' ').trim()

// Text that runs straight on from one element into the next ("Music" then "This week", or a bold lead-in set as its own
// line and then its text) is laid out apart on the page, so a space goes between them. Only a space: the words and
// their order do not change.
const glue = (a: string, b: string) => /[\p{L}\p{N}?!.:)’”%*]$/u.test(a) && /^[\p{L}\p{N}$£€(‘“[*]/u.test(b) ? a + ' ' + b : a + b

// A headline is set line by line in spans of its own (components/Bill.tsx) that already carry every space between words,
// and one may start inside a word ("Why make", "yourmind", "up exists"). Its lines join exactly as they are written.
const setAsWritten = (n: Node | string) => typeof n !== 'string' && /(?:^|\s)bill(?:-|\s|$)/.test(n.attrs.class || '')

function inline(n: Node | string, base: string): string {
  if (typeof n === 'string') return n
  if (hidden(n)) return ''
  if (n.tag === 'br') return '\n'
  let text = ''
  let after = false
  for (const c of n.children) {
    const words = inline(c, base)
    text = setAsWritten(c) || (typeof c === 'string' && !after) ? text + words : glue(text, words)
    after = typeof c !== 'string' && !setAsWritten(c)
  }
  if (n.tag === 'a' && n.attrs.href && squash(text)) {
    let href = n.attrs.href
    try { href = new URL(href, base).href } catch { /* keep it as written */ }
    // A bracket in an address, as Wikimedia writes them, would end the link early.
    return '[' + squash(text) + '](' + href.replace(/\(/g, '%28').replace(/\)/g, '%29') + ')'
  }
  if ((n.tag === 'b' || n.tag === 'strong') && squash(text)) return '**' + squash(text) + '**'
  if (n.tag === 'td' || n.tag === 'th') return squash(text).replace(/\|/g, '\\|') + '\u0000'
  return text
}

function blocks(n: Node, base: string, list?: 'ul' | 'ol'): string[] {
  const out: string[] = []
  let run = ''
  const flush = () => {
    const line = run.split('\n').map(squash).filter(Boolean).join('\n')
    if (line) out.push(line)
    run = ''
  }
  let item = 0
  let after = false
  for (const c of n.children) {
    if (typeof c !== 'string' && hidden(c)) continue
    if (typeof c !== 'string' && BLOCK.has(c.tag)) {
      flush()
      const inner = blocks(c, base, c.tag === 'ul' || c.tag === 'ol' ? c.tag : undefined)
      const level = /^h([1-6])$/.exec(c.tag)?.[1]
      if (level) { if (inner.length) out.push('#'.repeat(+level) + ' ' + inner.join(' ').replace(/\n/g, ' ')) }
      else if (c.tag === 'li') {
        item++
        const mark = list === 'ol' ? item + '. ' : '- '
        if (inner.length) out.push(mark + inner.join('\n').replace(/\n/g, '\n' + ' '.repeat(mark.length)))
      } else if (c.tag === 'tr') {
        const cells = inner.join('').split('\u0000').map(squash).filter(Boolean)
        if (cells.length) out.push('| ' + cells.join(' | ') + ' |')
      } else if (c.tag === 'table' || c.tag === 'thead' || c.tag === 'tbody' || c.tag === 'tfoot') {
        // A caption comes first, on its own; the rows follow as one table.
        out.push(...inner.filter(b => !b.startsWith('| ')), inner.filter(b => b.startsWith('| ')).join('\n'))
      } else if (c.tag === 'blockquote') out.push(...inner.map(b => b.replace(/^/gm, '> ')))
      else out.push(...inner)
    } else {
      const words = inline(c, base)
      run = setAsWritten(c) || (typeof c === 'string' && !after) ? run + words : glue(run, words)
    }
    after = typeof c !== 'string' && !setAsWritten(c)
  }
  flush()
  return out
}

/** A table's first row is its header: Markdown wants a rule under it. */
const ruled = (block: string) => {
  const rows = block.split('\n')
  if (!rows.every(r => r.startsWith('| ') && r.endsWith(' |'))) return block
  const rule = '|' + ' --- |'.repeat(rows[0].split(' | ').length)
  return [rows[0], rule, ...rows.slice(1)].join('\n')
}

/** The Markdown copy of an HTML page. `url` is the page's own address, for relative links. */
export function htmlToMarkdown(html: string, url: string): string {
  const body = readable(html).flatMap(n => blocks({ tag: 'div', attrs: {}, children: [n] }, url))
  return body.filter(Boolean).map(ruled).join('\n\n') + '\n'
}

/** The words of a Markdown copy with its markup taken off, to compare with the page's visible text. */
export function markdownText(md: string): string {
  return md
    .replace(/\[([^\]]*)\]\([^)\s]*\)/g, '$1')
    .replace(/^ +/gm, '')
    // A list item may open on a heading of its own.
    .replace(/^(?:(?:> |- |\d+\. )?#{1,6} |> |- |\d+\. )/gm, '')
    .replace(/^\|(?: --- \|)+$/gm, '')
    // A vertical bar in a headline is visible copy. Only a complete table row has cell separators.
    .replace(/^\| (.*) \|$/gm, (_, cells: string) => cells.replace(/ \| /g, ' '))
    .replace(/\\\|/g, '|')
    .replace(/\*\*/g, '')
    .replace(/\s+/g, ' ').trim()
}
