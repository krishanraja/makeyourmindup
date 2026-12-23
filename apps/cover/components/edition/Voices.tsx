'use client'

import { useEffect, useState } from 'react'
import type { Voice } from '@/lib/hub'
import './voices.css'

const PLATFORM: Record<Voice['platform'], string> = { youtube: 'YouTube', reddit: 'Reddit' }
const HOLD_MS = 6500

/** What people are saying about a story: public comments, word for word, one at a time. Every quote sits in the same
 *  grid cell, so the box is always as tall as the longest and the page never moves when the quote changes. It turns
 *  on by itself only while it is on screen, rests while the reader points at it or tabs into it, and with reduced motion
 *  waits for the reader to choose (3 Dec 2026, the brief: "classy and minimalist, not intrusive and stressful to look at"). */
export function Voices({ voices, className = '' }: { voices: Voice[]; className?: string }) {
  const [at, setAt] = useState(0)
  const [paused, setPaused] = useState(false)
  const [pointed, setPointed] = useState(false)
  const [focused, setFocused] = useState(false)
  const [still, setStill] = useState(true)
  const [box, setBox] = useState<HTMLElement | null>(null)
  const [seen, setSeen] = useState(false)

  useEffect(() => {
    const q = window.matchMedia('(prefers-reduced-motion: reduce)')
    const read = () => setStill(q.matches)
    read()
    q.addEventListener('change', read)
    return () => q.removeEventListener('change', read)
  }, [])
  useEffect(() => {
    if (!box || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.4 })
    io.observe(box)
    return () => io.disconnect()
  }, [box])
  const moving = !still && !paused && !pointed && !focused && seen && voices.length > 1
  useEffect(() => {
    if (!moving) return
    const t = window.setTimeout(() => setAt((i) => (i + 1) % voices.length), HOLD_MS)
    return () => window.clearTimeout(t)
  }, [moving, at, voices.length])

  return (
    <aside
      ref={setBox}
      className={'vx ' + className}
      aria-label="What people are saying"
      onMouseEnter={() => setPointed(true)}
      onMouseLeave={() => setPointed(false)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
    >
      <div className="vx-top">
        <div className="vx-heading">
          <p className="vx-k">What people are saying</p>
          {!still && voices.length > 1 && (
            <button type="button" className="vx-toggle" onClick={() => setPaused(!paused)}>
              {paused ? 'Resume' : 'Pause'}
            </button>
          )}
        </div>
        <div className="vx-dots" role="group" aria-label="Choose a comment">
          {voices.map((_, i) => (
            <button
              key={i}
              type="button"
              className={'vx-dot' + (i === at ? ' vx-now' + (moving ? ' vx-run' : '') : i < at ? ' vx-past' : '')}
              aria-label={`Comment ${i + 1} of ${voices.length}`}
              aria-pressed={i === at}
              onClick={() => setAt(i)}
            >
              <i />
            </button>
          ))}
        </div>
      </div>
      <div className="vx-stage" aria-live={moving ? 'off' : 'polite'}>
        {voices.map((v, i) => (
          <figure key={i} className={'vx-q' + (i === at ? ' vx-now' : '')} aria-hidden={i !== at}>
            <blockquote>
              <p>{v.text}</p>
            </blockquote>
            <figcaption>
              <a href={v.url} target="_blank" rel="noopener nofollow" tabIndex={i === at ? 0 : -1}>
                @{v.author} on {PLATFORM[v.platform]}
              </a>
              {typeof v.likes === 'number' && v.likes > 0 && <> · {v.likes} {v.likes === 1 ? 'like' : 'likes'}</>}
            </figcaption>
          </figure>
        ))}
      </div>
    </aside>
  )
}
