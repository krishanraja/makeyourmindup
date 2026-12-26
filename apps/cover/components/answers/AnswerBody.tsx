import React from 'react'
import type { Answer } from '@/lib/answers'

/** The words of one answer piece: the answer first, then why, then the piece it comes from. */
export function AnswerBody({ answer }: { answer: Answer }) {
  return <div className="mf an">
    <p className="mf-lede">{answer.answer}</p>
    {answer.sections.map(s => <section key={s.heading}>
      <h2>{s.heading}</h2>
      {s.paragraphs.map((p, i) => <p key={i}>{p}</p>)}
    </section>)}
    <h2>The full piece</h2>
    <p><a href={answer.source.url}>{answer.source.title}</a></p>
  </div>
}
