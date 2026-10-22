import { useRef } from 'react'
import { portfolio } from '../data/portfolio'
import { LineReveal, Reveal, ScrollTrigger, gsap, MQ, useGSAP } from '../components/motion'
import './process.css'

export function Process() {
  const listRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const list = listRef.current
      if (!list) return

      // Active stage: the one crossing the middle of the viewport. This is
      // state, not decoration, so it also runs with reduced motion.
      list.querySelectorAll<HTMLElement>('.process__stage').forEach((stage) => {
        ScrollTrigger.create({
          trigger: stage,
          start: 'top 55%',
          end: 'bottom 55%',
          toggleClass: { targets: stage, className: 'is-active' },
          onEnter: () => stage.classList.add('is-reached'),
          onEnterBack: () => stage.classList.add('is-reached'),
        })
      })

      // Progress line follows scroll position through the timeline.
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        gsap.fromTo(
          '.process__rail-fill',
          { scaleY: 0 },
          { scaleY: 1, ease: 'none', scrollTrigger: { trigger: list, start: 'top 55%', end: 'bottom 55%', scrub: 0.4 } },
        )
      })
      return () => mm.revert()
    },
    { scope: listRef },
  )

  return (
    <section id="process" className="section process theme-light" data-theme="light" aria-labelledby="process-title">
      <div className="container process__grid">
        <div className="process__intro">
          <Reveal>
            <p className="eyebrow">03 — Process</p>
          </Reveal>
          <LineReveal as="h2" id="process-title" className="h2 process__title" lines={['How I move from', 'question to product']} />
          <Reveal>
            <p className="prose process__lead">
              Every project is different, but the shape of the work is consistent: understand deeply, decide clearly, and test before
              committing. Stages overlap and repeat — this is a rhythm, not a waterfall.
            </p>
          </Reveal>
        </div>

        <div ref={listRef} className="process__list">
          <span className="process__rail" aria-hidden="true">
            <span className="process__rail-fill" />
          </span>
          <ol role="list" className="process__stages">
          {portfolio.process.map((s) => (
            <li key={s.number} className="process__stage">
              <span className="process__dot" aria-hidden="true" />
              <p className="mono process__num">
                <span className="visually-hidden">Stage </span>
                {s.number}
              </p>
              <h3 className="h3 process__name">{s.title}</h3>
              <p className="process__detail">{s.detail}</p>
              <Reveal as="ul" role="list" stagger y={12} className="process__activities">
                {s.activities.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </Reveal>
            </li>
          ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
