import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router'
import { ScrollTrigger } from '../motion'

/**
 * Router-aware scrolling:
 * - new page → top of the page, focus moves to <main> for screen readers
 * - URL with #hash → scroll to that section (retrying while lazy content mounts)
 */
export function ScrollManager() {
  const { pathname, hash, key } = useLocation()
  const firstLoad = useRef(true)

  useEffect(() => {
    let frame = 0
    let tries = 0
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    const go = () => {
      if (hash) {
        const target = document.getElementById(decodeURIComponent(hash.slice(1)))
        if (!target) {
          if (tries++ < 60) frame = requestAnimationFrame(go)
          return
        }
        ScrollTrigger.refresh()
        target.scrollIntoView({ behavior: reduce || firstLoad.current ? 'auto' : 'smooth', block: 'start' })
        if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1')
        target.focus({ preventScroll: true })
      } else {
        window.scrollTo({ top: 0, behavior: 'instant' })
        if (!firstLoad.current) document.getElementById('main')?.focus({ preventScroll: true })
        ScrollTrigger.refresh()
      }
      firstLoad.current = false
    }

    frame = requestAnimationFrame(go)
    return () => cancelAnimationFrame(frame)
  }, [pathname, hash, key])

  return null
}
