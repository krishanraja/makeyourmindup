import React from 'react'
import { fullDate, storyPath } from '@/lib/desks'
import { OwnAnswer } from '@/components/own/OwnAnswer'
import { dateOf } from './Story'
import type { Item } from '@/lib/hub'

export function StoryList({ stories, anchors = false, dated = true }: { stories: { date: string; item: Item }[]; anchors?: boolean; dated?: boolean }) {
  return <div className="desk-stories">{stories.map(({ date, item }) => (
    <article key={date + '/' + item.id} id={anchors ? item.id : undefined} tabIndex={anchors ? -1 : undefined}>
      <time className="sc" dateTime={date}>{fullDate(date)}</time>
      <h3><a href={dated && !anchors ? storyPath(date, item.id) : item.url}>{item.headline}</a></h3>
      <p>{item.dek}</p>
      {anchors && dated && (
        <>
          {item.why && <p className="c-why"><b>Why it matters.</b> {item.why}</p>}
          {item.question && (
            <div className="c-sit">
              <span className="c-sit-k">A question to think about</span>
              <p className="c-q">{item.question}</p>
              <OwnAnswer id={item.id} />
            </div>
          )}
        </>
      )}
      <p className="desk-prov"><a className="desk-source" href={item.url}>{item.source}</a>{' · '}<time dateTime={item.date}>{dateOf(item.date)}</time></p>
    </article>
  ))}</div>
}
