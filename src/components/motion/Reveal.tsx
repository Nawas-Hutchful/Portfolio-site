import { useRef, type ElementType, type ReactNode } from 'react'
import { gsap, MOTION, MQ, useGSAP } from './gsap'

interface RevealProps {
  children: ReactNode
  as?: ElementType
  className?: string
  /** Reveal direct children one after another instead of the wrapper as a whole. */
  stagger?: boolean
  delay?: number
  y?: number
  id?: string
  role?: string
}

/**
 * Fade-and-rise reveal, played once when the element enters the viewport.
 * Content is fully visible without JavaScript or with reduced motion: the
 * hidden start state is only applied inside the motion media query.
 */
export function Reveal({ children, as: Tag = 'div', className, stagger = false, delay = 0, y = MOTION.distance, id, role }: RevealProps) {
  const ref = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const el = ref.current
      if (!el) return
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        gsap.from(stagger ? el.children : el, {
          autoAlpha: 0,
          y,
          duration: MOTION.text,
          ease: MOTION.ease,
          delay,
          stagger: stagger ? MOTION.stagger : 0,
          clearProps: 'transform,opacity,visibility',
          scrollTrigger: { trigger: el, start: MOTION.start, once: true },
        })
      })
      return () => mm.revert()
    },
    { scope: ref },
  )

  return (
    <Tag ref={ref} className={className} id={id} role={role}>
      {children}
    </Tag>
  )
}
