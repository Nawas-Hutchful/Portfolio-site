import { useRef, type ReactNode } from 'react'
import { gsap, MOTION, MQ, useGSAP } from './gsap'

interface ImageRevealProps {
  children: ReactNode
  className?: string
}

/**
 * Mask reveal for media: the frame opens from a rounded inset while the
 * content settles from a slight zoom. Without motion it simply renders.
 */
export function ImageReveal({ children, className }: ImageRevealProps) {
  const ref = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const el = ref.current
      if (!el) return
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        const tl = gsap.timeline({
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
          defaults: { duration: MOTION.image, ease: MOTION.easeImage },
        })
        tl.fromTo(
          el,
          { clipPath: 'inset(14% 10% 14% 10% round 18px)' },
          { clipPath: 'inset(0% 0% 0% 0% round 0px)', clearProps: 'clipPath' },
        ).from(el.firstElementChild, { scale: 1.14, clearProps: 'transform' }, 0)
      })
      return () => mm.revert()
    },
    { scope: ref },
  )

  return (
    <div ref={ref} className={className} style={{ overflow: 'hidden' }}>
      {children}
    </div>
  )
}
