import { useRef, type ReactNode } from 'react'
import { gsap, MQ, useGSAP } from './gsap'

interface ParallaxProps {
  children: ReactNode
  /** Total travel as a percentage of the element's height. Keep it small. */
  amount?: number
  className?: string
}

/** Restrained scrubbed parallax. Tablet and up only; off for reduced motion. */
export function Parallax({ children, amount = 8, className }: ParallaxProps) {
  const ref = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const el = ref.current
      if (!el) return
      const mm = gsap.matchMedia()
      mm.add(MQ.motionTablet, () => {
        gsap.fromTo(
          el,
          { yPercent: -amount / 2 },
          {
            yPercent: amount / 2,
            ease: 'none',
            scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
          },
        )
      })
      return () => mm.revert()
    },
    { scope: ref, dependencies: [amount] },
  )

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}
