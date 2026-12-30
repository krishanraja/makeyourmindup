import { BILL, billLines } from './bill'
import { desks, storyPath } from './desks'
import type { Story } from './edition'
import { logoFile } from './logos'
import { HEADLINES_PATH, namedIn, uncounted, type Headlines } from './pictures'
import { roomImage } from './room-images'
import { ofShown } from './saves'

/** Copy budgets guide the cut. Ink is measured again on the actual phone.
 * An unusually long headline becomes running copy, never a tiny poster or an ellipsis. */
export const printRules = {
  headline: 80, summaryWords: 36, summaryCharacters: 210, maxArticle: 2400,
  comparison: { minRows: 2, maxRows: 4 },
  viewport: { minBody: 17, minTarget: 44 },
  motion: { cycleSeconds: 8.6, maxTravelPx: 5, idleFps: 24 },
}
const words = (s?: string) => (s || '').trim().replace(/\s+/gu, ' ')
const format = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })
const rooms = { publishing_media: 'publishing', music: 'music', gaming: 'gaming', sport: 'sport', art_design: 'art', film_tv: 'film' }
const labels = { publishing_media: 'Publishing', music: 'Music', gaming: 'Gaming', sport: 'Sport', art_design: 'Design', film_tv: 'Film & TV' }
const alt = {
  publishing_media: 'Newspapers on a printing press', music: 'Headphones', gaming: 'An esports stage',
  sport: 'A stadium', film_tv: 'A film set', art_design: 'An art gallery',
}

/** A cover the phone's reader can draw. Substack keeps covers on a storage host that never says another site may draw
 *  them, so the browser refused every one and the desk photograph always stood in. Substack's own picture service holds
 *  the same file, says any site may, and sends fewer bytes. The whole cover comes, never cropped. */
export const drawableCover = (url: string) => /^https:\/\/substack-post-media\.s3\.amazonaws\.com\//.test(url)
  ? 'https://substackcdn.com/image/fetch/w_1456,c_limit,f_auto,q_auto:good/' + encodeURIComponent(url) : url

/** Keep the original date window, omissions and ranking, or omit the whole graphic. */
export function comparison(input: Headlines | null, day: string) {
  if (!input || input.read < 1 || input.days.length < 2) return null
  const from = input.days[0], to = input.days[input.days.length - 1]
  const elapsed = Date.parse(day) - Date.parse(to)
  if (!(elapsed >= 0 && elapsed <= 7 * 86400000) || Date.parse(to) - Date.parse(from) > 90 * 86400000) return null
  if (input.days.some((d, i) => !Number.isFinite(Date.parse(d)) || (i && d <= input.days[i - 1]))) return null
  const rows = namedIn(input, 'all', printRules.comparison.maxRows).map(({ name, key, total }, i) => ({
    brand: words(name), total, mark: 'company' + i, file: logoFile(key)?.file,
  }))
  if (rows.length < 2 || new Set(rows.map(r => r.brand.toLowerCase())).size !== rows.length ||
      rows.some(r => !r.brand || r.brand.length > 20 || !Number.isSafeInteger(r.total) || r.total > input.read)) return null
  const gap = uncounted(input.days)
  if (gap.length > 32) return null
  return { from, to, gap, read: input.read, rows, link: HEADLINES_PATH }
}

export function magazineIssue(day: string, three: Story[], headlines: Headlines | null, question: string, open: boolean, part = 0, parts = 1) {
  const pictures: Record<string, string> = { mark: '/hub/wordmark-on-colour.svg', seal: '/hub/split-mark.svg' }
  const stories = three.slice(0, 3).map((story, index) => {
    const { item, own } = story
    const title = words(item.headline)
    const sector = item.subsector
    const name = desks[sector].label
    const short = labels[sector]
    const photo = 'room' + index
    pictures[photo] = roomImage(sector)
    // Images with credits, portraits and captions stay with the full article. Only a
    // whole, uncropped own-piece cover can replace the desk photo on a feature.
    const cover = own?.cover && own.image && /^https:\/\//.test(own.image) ? own.image : null
    const visual = cover ? 'cover' + index : photo
    if (cover) pictures[visual] = drawableCover(cover)
    const long = title.length > printRules.headline || title.split(' ').length > 18 || /\S{25}/u.test(title)
    const summary = words(item.dek) || words(story.why) || words(item.question)
    const body = [long ? title : '', summary && summary !== title ? summary : ''].filter(Boolean).join(' ')
    // Protect line measurement even from a malformed upstream document. A whole
    // headline, or a desk and source link, leads to the unabridged original.
    const safeBody = body.length <= printRules.maxArticle ? body : (long && title.length <= printRules.maxArticle ? title : '')
    const poster = long ? [name] : billLines(title, { ...BILL.storyPhone, maxLines: 4 }).map(line => line.text)
    return {
      id: item.id, name, short, photo, visual, fallback: rooms[sector], kind: own ? 'feature' : 'story',
      headline: poster.length ? poster : [name], body: safeBody,
      separate: safeBody.length > printRules.summaryCharacters || safeBody.split(' ').length > printRules.summaryWords,
      link: own?.link || storyPath(day, item.id), save: ofShown(day, story), sourceName: words(item.source),
      date: format.format(new Date(item.date)), alt: alt[sector],
    }
  })
  const chart = comparison(headlines, day)
  for (const row of chart?.rows ?? []) if (row.file) pictures[row.mark] = '/logos/' + row.file
  return {
    date: day, stories, chart, pictures, open, part, parts, headline: billLines(question, BILL.openingPhone).map(l => l.text),
    tagline: part ? 'More stories from today’s edition.' : 'AI news for the creative industries, every morning.',
    digest: { offer: 'Get the week’s best in one free email.', consent: 'Free. Unsubscribe at any time.' },
  }
}
export type MagazineIssue = ReturnType<typeof magazineIssue>
