import { useRef, type ElementType } from 'react'
import { gsap, MOTION, MQ, useGSAP } from './gsap'

interface LineRevealProps {
  /** One string per visual line. Line breaks are part of the composition. */
  lines: readonly string[]
  as?: ElementType
  className?: string
  id?: string
  /**
   * 'scroll' reveals on viewport entry. 'manual' renders the masks only, so a
   * parent timeline can animate `.line-inner` (used by the hero).
   */
  trigger?: 'scroll' | 'manual'
}

/** Masked line-by-line text reveal. Text stays real, selectable and crawlable. */
export function LineReveal({ lines, as: Tag = 'h2', className, id, trigger = 'scroll' }: LineRevealProps) {
  const ref = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      if (trigger !== 'scroll' || !ref.current) return
      const el = ref.current
      const scrollTrigger = { trigger: el, start: MOTION.start, once: true }
      const mm = gsap.matchMedia()
      mm.add(MQ.motionLines, () => {
        gsap.from(el.querySelectorAll('.line-inner'), {
          yPercent: 105,
          duration: MOTION.text,
          ease: MOTION.easeText,
          stagger: MOTION.stagger,
          scrollTrigger,
        })
      })
      // Narrow screens: lines flow as one paragraph, so reveal the block as a whole.
      mm.add(MQ.motionNarrow, () => {
        gsap.from(el, { autoAlpha: 0, y: MOTION.distance, duration: MOTION.text, ease: MOTION.ease, scrollTrigger })
      })
      return () => mm.revert()
    },
    { scope: ref, dependencies: [trigger] },
  )

  return (
    <Tag ref={ref} className={className} id={id}>
      {lines.map((line, i) => (
        <span className="line-mask" key={i}>
          {/* trailing space keeps words separated for screen readers and copy/paste */}
          <span className="line-inner">{line} </span>
        </span>
      ))}
    </Tag>
  )
}
