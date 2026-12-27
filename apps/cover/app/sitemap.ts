import type { MetadataRoute } from 'next'
import { ANSWERS, answerPath } from '@/lib/answers'
import { absolute } from '@/lib/discovery'
import { deskKeys, desks, editionPath } from '@/lib/desks'
import { legalUpdated, SITE } from '@/lib/content'
import { companyPath } from '@/lib/companies'
import { companyPages } from '@/lib/company-pages'
import { numberPages } from '@/lib/number-pages'
import { numberPath } from '@/lib/numbers'
import { headlinePicture, toolPicture } from '@/lib/picture-pages'
import { HEADLINES_PATH, TOOLS_PATH } from '@/lib/pictures'
import { archiveDates, latestEdition } from '@/lib/published'

export const revalidate = 900
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [archive, latest, all, numbers, headlines, tools] = await Promise.all([archiveDates(), latestEdition(), companyPages(), numberPages(), headlinePicture(), toolPicture()])
  const dates = archive || []
  const modified = latest?.generated_at || dates[0]
  return [
    ...['/', ...deskKeys.map(k => '/' + desks[k].slug), '/creative-24', '/editions', '/why'].map(path => ({
      url: absolute(path), lastModified: modified,
    })),
    ...dates.map(date => ({ url: absolute(editionPath(date)), lastModified: latest?.edition_date === date ? latest.generated_at : date })),
    ...(all?.companies.length ? ['/companies', ...all.companies.map(c => companyPath(c.slug))].map(path => ({ url: absolute(path), lastModified: modified })) : []),
    ...(numbers?.length ? ['/numbers', ...numbers.map(n => numberPath(n.slug))].map(path => ({ url: absolute(path), lastModified: modified })) : []),
    ...[headlines && HEADLINES_PATH, tools && TOOLS_PATH].filter(path => path !== null).map(path => ({ url: absolute(path), lastModified: modified })),
    ...ANSWERS.map(a => ({ url: absolute(answerPath(a.slug)), lastModified: a.approved_on })),
    { url: absolute('/terms'), lastModified: legalUpdated() },
    { url: absolute('/privacy'), lastModified: legalUpdated(SITE.legal.privacy.updated) },
  ]
}
