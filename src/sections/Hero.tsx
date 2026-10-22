import { useRef } from 'react'
import { portfolio } from '../data/portfolio'
import { ButtonLink } from '../components/ui/Button'
import { HeroComposition } from '../components/ui/HeroComposition'
import { LineReveal, gsap, MQ, useGSAP } from '../components/motion'
import './hero.css'

export function Hero() {
  const ref = useRef<HTMLElement>(null)
  const { hero } = portfolio

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      // Entrance: ~1.1s, everything usable from the first frame.
      mm.add({ lines: MQ.motionLines, narrow: MQ.motionNarrow }, (ctx) => {
        const { lines } = ctx.conditions as { lines: boolean; narrow: boolean }
        const tl = gsap.timeline({ defaults: { ease: 'power3.out', duration: 0.6 } })
        tl.from('.hero__ambient', { opacity: 0, scale: 1.08, duration: 1.1, ease: 'power2.out' }, 0)
          .from('.hero__label', { autoAlpha: 0, y: 14, duration: 0.45 }, 0.05)
          .from(
            lines ? '.hero__title .line-inner' : '.hero__title',
            lines ? { yPercent: 105, stagger: 0.08, duration: 0.7 } : { autoAlpha: 0, y: 24, duration: 0.7 },
            0.12,
          )
          .from('.hero__intro', { autoAlpha: 0, y: 20, duration: 0.55 }, 0.45)
          .from('.hero__ctas > *', { autoAlpha: 0, y: 16, stagger: 0.07, duration: 0.5 }, 0.55)
          .from('.hero__visual', { autoAlpha: 0, y: 32, duration: 0.9, ease: 'expo.out' }, 0.2)
          .from('.hero__cue', { autoAlpha: 0, duration: 0.4 }, 0.85)
      })

      // Scroll-away: the composition recedes slightly; the text stays readable.
      mm.add(MQ.motionTablet, () => {
        const st = { trigger: ref.current, start: 'top top', end: 'bottom top', scrub: true }
        gsap.to('.hero__visual-inner', { scale: 0.9, yPercent: -8, ease: 'none', scrollTrigger: st })
        gsap.to('.hero__title', { y: -48, ease: 'none', scrollTrigger: st })
      })

      return () => mm.revert()
    },
    { scope: ref },
  )

  return (
    <section ref={ref} id="top" className="hero theme-dark" data-theme="dark" aria-labelledby="hero-title">
      <div className="hero__ambient" aria-hidden="true" />
      <div className="container hero__grid">
        <div className="hero__copy">
          <p className="eyebrow hero__label">{hero.label}</p>
          <LineReveal as="h1" id="hero-title" className="display hero__title" lines={hero.headline} trigger="manual" />
          <p className="lead hero__intro">{hero.intro}</p>
          <div className="hero__ctas">
            <ButtonLink to="#work">Explore my work</ButtonLink>
            <ButtonLink to="#about" variant="secondary" icon="none">
              About me
            </ButtonLink>
          </div>
        </div>
        <div className="hero__visual">
          <div className="hero__visual-inner">
            <HeroComposition />
          </div>
        </div>
      </div>
      <a href="#approach" className="hero__cue">
        <span className="mono">Scroll</span>
        <span className="hero__cue-track" aria-hidden="true">
          <span className="hero__cue-dot" />
        </span>
      </a>
    </section>
  )
}
