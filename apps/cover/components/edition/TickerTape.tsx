'use client'

import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import type { Snapshot, Stock } from '@/lib/hub'
import { Spark } from './MarketValues'
import { capital, closeDay, moveClass, moveWords, plainName } from '@/lib/plain-market'
import './motion.css'

type Props = {
  index: Snapshot['ticker']['index']
  asOf: string | null
  stocks: [string, Stock][]
  scope: string
  children: ReactNode
}

export function TickerTape({ index, asOf, stocks, scope, children }: Props) {
  const viewport = useRef<HTMLDivElement>(null)
  const group = useRef<HTMLDivElement>(null)
  const [copies, setCopies] = useState(1)

  useLayoutEffect(() => {
    const box = viewport.current
    const first = group.current
    if (!box || !first || !stocks.length || !window.ResizeObserver) return
    function measure() {
      if (!box || !first) return
      const width = first.getBoundingClientRect().width
      if (!width) return
      setCopies(1 + Math.ceil(box.clientWidth / width))
      box.style.setProperty('--lap-distance', -width + 'px')
      box.style.setProperty('--lap-time', width / 50 + 's')
      box.dataset.running = 'true'
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(box)
    ro.observe(first)
    return () => {
      ro.disconnect()
      delete box.dataset.running
    }
  }, [scope, stocks.length])

  const entries = stocks.map(([symbol, stock]) => (
    <span className="mv" key={symbol}>
      <b className="nm">{plainName(stock.name)}</b>
      <span className={moveClass(stock.day_pct)}>{moveWords(stock.day_pct)}</span>
    </span>
  ))
  const day = closeDay(asOf)
  return <div className="ticker">
    <div className="wrap tick-row">
      <div className="idx">
        <span className="idx-name">Creative shares</span>
        <Spark data={index.series} width={58} height={18} />
        <span className={moveClass(index.day_pct)}>{capital(moveWords(index.day_pct))}</span>
      </div>
      <div className="movers" role="region" tabIndex={0} ref={viewport}
        aria-label={scope + ' share prices'} aria-live="off">
        <div className="tape-track" key={scope}>
          <div className="tape-group" ref={group}>{entries.length ? entries : 'Prices unavailable'}</div>
          {Array.from({ length: copies - 1 }, (_, i) => (
            <div className="tape-group" aria-hidden="true" key={i}>{entries}</div>
          ))}
        </div>
      </div>
      <span className="tick-label">{day ? 'Prices at ' + day + ' close' : 'No prices yet'}</span>
      {children}
    </div>
  </div>
}
