import { useEffect, useState } from 'react'

export interface ActiveSection {
  /** id of the section currently under the navigation bar */
  id: string | null
  /** theme of that section, so the nav can adapt its contrast */
  theme: 'dark' | 'light'
}

/**
 * Watches every `[data-theme]` region inside <main> and reports which one
 * sits under the top band of the viewport (where the nav is). Re-scans when
 * route content mounts, including lazily loaded pages.
 */
export function useActiveSection(): ActiveSection {
  const [state, setState] = useState<ActiveSection>({ id: null, theme: 'dark' })

  useEffect(() => {
    const main = document.getElementById('main')
    if (!main || typeof IntersectionObserver === 'undefined') return

    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((e) => e.isIntersecting)
        if (!hit) return
        const el = hit.target as HTMLElement
        const next: ActiveSection = { id: el.id || null, theme: el.dataset.theme === 'light' ? 'light' : 'dark' }
        setState((prev) => (prev.id === next.id && prev.theme === next.theme ? prev : next))
      },
      // A thin band just below the top edge of the viewport.
      { rootMargin: '-40px 0px -92% 0px', threshold: 0 },
    )

    const scan = () => {
      io.disconnect()
      main.querySelectorAll<HTMLElement>('[data-theme]').forEach((el) => io.observe(el))
    }
    scan()

    const mo = new MutationObserver(scan)
    mo.observe(main, { childList: true })

    return () => {
      mo.disconnect()
      io.disconnect()
    }
  }, [])

  return state
}
