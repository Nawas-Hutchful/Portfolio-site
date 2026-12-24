import { useCallback, useRef } from 'react'
import { Download } from 'lucide-react'
import { portfolio } from '../data/portfolio'
import { ButtonLink } from '../components/ui/Button'
import { HeroRing } from '../components/hero-ring/HeroRing'
import { LineReveal, gsap, MQ, useGSAP } from '../components/motion'
import './hero.css'

// The rings zoom out first; the copy follows this long after the ring starts.
const CONTENT_DELAY = 0.75
// Never keep the copy waiting on three.js for longer than this (seconds).
const MAX_WAIT = 0.9

export function Hero() {
  const ref = useRef<HTMLElement>(null)
  const intro = useRef<gsap.core.Timeline | null>(null)
  const { hero } = portfolio

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      // Entrance: the copy is staged by a paused timeline that starts when the
      // 3D ring begins its zoom-out (or after MAX_WAIT, whichever comes first).
      mm.add({ lines: MQ.motionLines, narrow: MQ.motionNarrow }, (ctx) => {
        const { lines } = ctx.conditions as { lines: boolean; narrow: boolean }
        const tl = gsap.timeline({ paused: true, delay: CONTENT_DELAY, defaults: { ease: 'power3.out', duration: 0.6 } })
        tl.from('.hero__label', { autoAlpha: 0, y: 14, duration: 0.45 }, 0)
          .from(
            lines ? '.hero__title .line-inner' : '.hero__title',
            lines ? { yPercent: 105, stagger: 0.08, duration: 0.7 } : { autoAlpha: 0, y: 24, duration: 0.7 },
            0.07,
          )
          .from('.hero__intro', { autoAlpha: 0, y: 20, duration: 0.55 }, 0.4)
          .from('.hero__ctas > *', { autoAlpha: 0, y: 16, stagger: 0.07, duration: 0.5 }, 0.5)
          .from('.hero__cue', { autoAlpha: 0, duration: 0.4 }, 0.8)
        intro.current = tl
        gsap.from('.hero__ambient', { opacity: 0, duration: 1.2, ease: 'power2.out' })
        const fallback = gsap.delayedCall(MAX_WAIT, () => tl.play())
        return () => {
          fallback.kill()
          intro.current = null
        }
      })

      // Scroll-away: the ring layer drifts down at half the scroll speed so the
      // rings stay in view while they grow (the growth itself is in HeroRing).
      mm.add(MQ.motion, () => {
        const st = { trigger: ref.current, start: 'top top', end: 'bottom top', scrub: true, invalidateOnRefresh: true }
        gsap.to('.hero__ring', { y: () => (ref.current?.offsetHeight ?? 0) * 0.5, ease: 'none', scrollTrigger: st })
        gsap.to('.hero__copy', { y: -48, ease: 'none', scrollTrigger: st })
      })

      return () => mm.revert()
    },
    { scope: ref },
  )

  const onRingReady = useCallback(() => {
    const tl = intro.current
    if (tl && !tl.isActive() && tl.progress() === 0) tl.play()
  }, [])

  return (
    <section ref={ref} id="top" className="hero theme-dark" data-theme="dark" aria-labelledby="hero-title">
      <div className="hero__ambient" aria-hidden="true" />
      <HeroRing className="hero__ring" onReady={onRingReady} />
      <div className="hero__scrim" aria-hidden="true" />
      <div className="container hero__copy">
        <p className="eyebrow hero__label">{hero.label}</p>
        <LineReveal as="h1" id="hero-title" className="display hero__title" lines={hero.headline} trigger="manual" />
        <p className="lead hero__intro">{hero.intro}</p>
        <div className="hero__ctas">
          <ButtonLink to="#work">Explore my work</ButtonLink>
          <ButtonLink to="#about" variant="secondary" icon="none">
            About me
          </ButtonLink>
          {portfolio.cvUrl && (
            <a href={portfolio.cvUrl} className="btn btn--secondary" download>
              <Download className="btn__icon" size={18} aria-hidden />
              <span>Download CV</span>
              <span className="visually-hidden"> (PDF)</span>
            </a>
          )}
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
