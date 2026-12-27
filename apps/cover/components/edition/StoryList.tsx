import React from 'react'
import { fullDate, storyPath } from '@/lib/desks'
import { OwnAnswer } from '@/components/own/OwnAnswer'
import { Save } from '@/components/saves/Save'
import { ofStory } from '@/lib/saves'
import { Logo } from '@/components/pictures/Logo'
import { pictured } from '@/lib/edition'
import { roomImage } from '@/lib/room-images'
import { Credit, dateOf, Picture } from './Story'
import type { Item } from '@/lib/hub'

export function StoryList({ stories, anchors = false, dated = true, pictures = false, shown = [] }: { stories: { date: string; item: Item }[]; anchors?: boolean; dated?: boolean; /** Each story by its photograph, or the logo of a company it names. */ pictures?: boolean; /** Photographs already on the page. */ shown?: string[] }) {
  const used = new Set(shown)
  return <div className="desk-stories">{stories.map(({ date, item }) => (
    <article key={date + '/' + item.id} id={anchors ? item.id : undefined} tabIndex={anchors ? -1 : undefined}>
      <time className="sc" dateTime={date}>{fullDate(date)}</time>
      <h3><a href={dated && !anchors ? storyPath(date, item.id) : item.url}>{item.headline}</a></h3>
      <p>{item.dek}</p>
      {pictures && <Pic {...pictured(item, used)} room={item.subsector} />}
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
      {dated && <Save it={ofStory(date, item)} place="list" />}
      <p className="desk-prov"><a className="desk-source" href={item.url}>{item.source}</a>{' · '}<time dateTime={item.date}>{dateOf(item.date)}</time></p>
    </article>
  ))}</div>
}

export function Pic({ photo, logo, room }: ReturnType<typeof pictured> & { /** Whose photograph stands in if the story's own will not load. */ room?: string }) {
  if (!photo && !logo) return null
  return <div className="ds-pic">{photo ? <><Picture src={photo.url!} fallback={roomImage(room)} /><Credit photo={photo} /></> : <Logo of={logo!.key} name={logo!.name} />}</div>
}
