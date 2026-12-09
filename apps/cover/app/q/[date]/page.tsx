import { notFound } from 'next/navigation'
import { QPage } from '@/components/q/QPage'
import { SectionPage } from '@/components/edition/SectionPage'
import { SubscribeForm } from '@/components/edition/Subscribe'
import { Tally } from '@/components/Tally'
import { SITE } from '@/lib/content'
import { loadQ, qMeta, qPath, QUnavailable } from '@/lib/q'

// One week's own question card, the address the weekly LinkedIn post and a week's share image carry. The date is the
// last day of the week it covers (the Saturday Brain Food went out). Never indexed, never in the sitemap.
export const revalidate = 3600
// No week is built ahead: each is rendered on its first visit and kept for the hour.
export async function generateStaticParams() {
  return []
}

type Props = { params: Promise<{ date: string }> }

async function read(date: string) {
  try {
    return await loadQ(date)
  } catch (e) {
    if (e instanceof QUnavailable) return undefined
    throw e
  }
}

export async function generateMetadata({ params }: Props) {
  const { date } = await params
  const q = await read(date)
  if (q === null) notFound()
  if (q === undefined) return { title: SITE.q.heading, robots: { index: false, follow: true } }
  return qMeta(qPath(date), q.question, SITE.q.heading, SITE.q.description, qPath(date) + '/opengraph-image')
}

export default async function Page({ params }: Props) {
  const { date } = await params
  const q = await read(date)
  if (q === null) notFound()
  if (q === undefined)
    return (
      <SectionPage title={SITE.q.heading} crumb={{ name: SITE.q.heading, path: qPath(date) }}>
        <p>{SITE.q.unavailable}</p>
        <SubscribeForm src="q" />
      </SectionPage>
    )
  return (
    <>
      <Tally event="q_open" src="q" />
      <QPage q={q} />
    </>
  )
}
