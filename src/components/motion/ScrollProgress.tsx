import { useRef } from 'react'
import { gsap, useGSAP } from './gsap'
import './motion.css'

/**
 * Thin reading-progress bar pinned to the top of the viewport.
 * It reflects position, so it stays active with reduced motion (it is
 * scroll-linked, not decorative) but has no easing.
 */
export function ScrollProgress() {
  const ref = useRef<HTMLDivElement>(null)

  useGSAP(() => {
    gsap.fromTo(
      ref.current,
      { scaleX: 0 },
      {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: { trigger: document.documentElement, start: 'top top', end: 'bottom bottom', scrub: true },
      },
    )
  })

  return (
    <div className="scroll-progress" aria-hidden="true">
      <div ref={ref} className="scroll-progress__bar" />
    </div>
  )
}
