import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

// Register once, before any component uses them.
gsap.registerPlugin(ScrollTrigger, useGSAP)

/** Shared timings. Keep in sync with the CSS motion tokens in styles/tokens.css. */
export const MOTION = {
  ease: 'power2.out',
  easeText: 'power3.out',
  easeImage: 'expo.out',
  text: 0.7,
  image: 0.95,
  stagger: 0.08,
  distance: 28,
  /** Where one-time reveals start: element top reaches 85% of the viewport. */
  start: 'top 85%',
} as const

/** Media queries used with gsap.matchMedia(). Animations only run where they match. */
export const MQ = {
  motion: '(prefers-reduced-motion: no-preference)',
  /** Authored headline lines are kept (and masked) from 600px up; below that text flows naturally. */
  motionLines: '(prefers-reduced-motion: no-preference) and (min-width: 600px)',
  motionNarrow: '(prefers-reduced-motion: no-preference) and (max-width: 599px)',
  motionDesktop: '(prefers-reduced-motion: no-preference) and (min-width: 1024px)',
  motionTablet: '(prefers-reduced-motion: no-preference) and (min-width: 768px)',
  finePointer: '(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)',
} as const

export { gsap, ScrollTrigger, useGSAP }
