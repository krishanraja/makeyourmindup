'use client'

import { useEffect, useState } from 'react'

/** Start with the server's verdict. A cached or suspended page can lose
 * freshness in place. Only new server evidence can extend the deadline. */
export function useUntil(deadline: number) {
  const [checked, setChecked] = useState(0)
  useEffect(() => {
    if (!deadline) return
    let timer: number
    function check() {
      clearTimeout(timer)
      const now = Date.now()
      if (now >= deadline) setChecked(now)
      else timer = window.setTimeout(check, Math.min(deadline - now, 2_147_483_647))
    }
    check()
    window.addEventListener('pageshow', check)
    document.addEventListener('visibilitychange', check)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('pageshow', check)
      document.removeEventListener('visibilitychange', check)
    }
  }, [deadline])
  return deadline > checked
}
