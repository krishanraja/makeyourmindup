import { notFound } from 'next/navigation'
import { AnswerBody } from '@/components/answers/AnswerBody'
import { SectionPage } from '@/components/edition/SectionPage'
import { Tally } from '@/components/Tally'
import { ANSWERS, answerPath } from '@/lib/answers'
import { absolute, missingPage, pageMeta, publication, publisher } from '@/lib/discovery'
import '../../why/why.css'
import './answers.css'

export const revalidate = 900
export const dynamicParams = false
export const generateStaticParams = () => ANSWERS.map(a => ({ slug: a.slug }))

type Props = { params: Promise<{ slug: string }> }
const find = async (params: Props['params']) => {
  const { slug } = await params
  return ANSWERS.find(a => a.slug === slug)
}

export async function generateMetadata({ params }: Props) {
  const a = await find(params)
  return a ? pageMeta(answerPath(a.slug), a.question + ' | ' + publication, a.answer, '/opengraph-image', a.question) : missingPage('Answer not found')
}

export default async function Page({ params }: Props) {
  const a = await find(params)
  if (!a) notFound()
  const url = absolute(answerPath(a.slug))
  // A sign-up that starts here is counted as src=answers.
  return <SectionPage question paper="coral" title={a.question} crumb={{ name: a.question, path: answerPath(a.slug) }} subscribeHref="/?subscribe&from=mym&src=answers"
    nodes={[{ '@type': 'Article', '@id': url, url, headline: a.question, abstract: a.answer, author: publisher, publisher, isBasedOn: a.source.url }]}>
    <Tally />
    <AnswerBody answer={a} />
  </SectionPage>
}
