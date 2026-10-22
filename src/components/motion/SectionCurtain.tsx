import { useRef, type ReactNode } from 'react'
import { gsap, MQ, useGSAP } from './gsap'

interface SectionCurtainProps {
  children: ReactNode
  id?: string
  className?: string
  theme: 'dark' | 'light'
  labelledBy?: string
}

/**
 * Section background transition: as the section scrolls in, its surface
 * widens from a rounded, inset panel to full bleed — like a scene sliding
 * over the previous one. Tablet and up only; reduced motion shows the final
 * state. Only `clip-path` on this element is animated.
 */
export function SectionCurtain({ children, id, className = '', theme, labelledBy }: SectionCurtainProps) {
  const ref = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const el = ref.current
      if (!el) return
      const mm = gsap.matchMedia()
      mm.add(MQ.motionTablet, () => {
        gsap.fromTo(
          el,
          { clipPath: 'inset(0% 3% 0% 3% round 40px 40px 0px 0px)' },
          {
            clipPath: 'inset(0% 0% 0% 0% round 0px 0px 0px 0px)',
            ease: 'none',
            scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 35%', scrub: true },
          },
        )
      })
      return () => mm.revert()
    },
    { scope: ref },
  )

  return (
    <section ref={ref} id={id} className={`section theme-${theme} ${className}`} data-theme={theme} aria-labelledby={labelledBy}>
      {children}
    </section>
  )
}
