import React from 'react'
import { fullDate, storyPath } from '@/lib/desks'
import { story } from '@/lib/edition'
import type { Item } from '@/lib/hub'
import { COPY } from '@/lib/pictures'
import { ofStory } from '@/lib/saves'
import { ROOM_IMAGES, roomImage } from '@/lib/room-images'
import { Credit, Picture } from '../edition/Story'
import { Save } from '../saves/Save'
import { Sheet } from './Sheet'

type Dated = { date: string; item: Item }
/** The newest stories that can each have a picture of their own: no photograph is shown twice. */
export function different(stories: Dated[], most: number) {
  const used = new Set<string>()
  return stories.flatMap(({ date, item }) => {
    const s = story(item, false), photo = s.art?.url ? s.art : s.portrait?.url ? s.portrait : null
    const src = photo && !used.has(photo.url!) ? photo.url! : photo ? undefined : ROOM_IMAGES[item.subsector].find(p => !used.has(p))
    if (!src || used.size >= most) return []
    used.add(src)
    return [{ date, item, src, photo }]
  })
}

/** An industry's newest stories by their pictures: the newest large, the next two beside it. */
export function StoryCards({ three }: { three: ReturnType<typeof different> }) {
  if (three.length < 3) return null
  return <Sheet id="pi-stories" kind="stories" paper="cream" place="page" title={COPY.stories.title}>
    <ol className="sc-list">{three.map(({ date, item, src, photo }) => <li key={item.id}>
      <figure><a href={storyPath(date, item.id)} tabIndex={-1} aria-hidden="true"><Picture src={src} fallback={roomImage(item.subsector)} large priority /></a>{photo && <Credit photo={photo} />}</figure>
      <p className="sc-day"><time dateTime={date}>{fullDate(date).replace(/ \d{4}$/, '')}</time></p>
      <h3><a href={storyPath(date, item.id)}>{item.headline}</a></h3>
        {item.question && <p className="sc-q">{item.question}</p>}
        <Save it={ofStory(date, item)} place="list" />
      </li>)}</ol>
  </Sheet>
}
