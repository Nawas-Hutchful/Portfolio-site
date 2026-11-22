import { useEffect, useRef, useSyncExternalStore } from 'react'
import { galleryTransition, toRect, type Rect } from './transition'
import './gallery-transition.css'

const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)'
/** Give up waiting for the other page after this long and fade away. */
const TIMEOUT = 4000

const place = (el: HTMLElement, r: Rect) => {
  el.style.left = `${r.x}px`
  el.style.top = `${r.y}px`
  el.style.width = `${r.width}px`
  el.style.height = `${r.height}px`
}
const frame = (r: Rect, radius: number) => ({
  left: `${r.x}px`,
  top: `${r.y}px`,
  width: `${r.width}px`,
  height: `${r.height}px`,
  borderRadius: `${radius}px`,
})

/** The case study's cover, once its page has mounted. */
const findTarget = (slug: string) => document.querySelector<HTMLElement>(`[data-gallery-target="${slug}"] .case-hero__media`)

/**
 * Carries a project's artwork between the gallery hall and its case study,
 * so the zoom into a frame becomes the case study's cover (and back again).
 * Lives in the layout, above the routes, so it survives the page change.
 */
export function GalleryTransition() {
  const state = useSyncExternalStore(galleryTransition.subscribe, galleryTransition.get, galleryTransition.get)
  const backdropRef = useRef<HTMLDivElement>(null)
  const imageRef = useRef<HTMLImageElement>(null)

  useEffect(() => {
    const backdrop = backdropRef.current
    const image = imageRef.current
    const { phase, slug, rect, landing } = state
    if (phase === 'idle' || !backdrop || !image || !slug || !rect) return
    let cancelled = false
    let raf = 0
    const timer = window.setTimeout(() => {
      backdrop.animate({ opacity: [Number(getComputedStyle(backdrop).opacity), 0] }, { duration: 300, fill: 'forwards' })
      image.animate({ opacity: [1, 0] }, { duration: 300, fill: 'forwards' }).finished.then(() => !cancelled && galleryTransition.finish())
    }, TIMEOUT)

    if (phase === 'opening') {
      // The image sits exactly where the frame's artwork is; the page darkens behind it.
      place(image, rect)
      backdrop.animate({ opacity: [0, 1] }, { duration: 420, easing: 'ease-out', fill: 'forwards' })
      let target: HTMLElement | null = null
      let settle = 0
      const wait = () => {
        if (cancelled) return
        target ??= findTarget(slug)
        if (target) target.setAttribute('data-gallery-landing', '')
        // A couple of frames after it appears, the new page has scrolled to its top and laid out.
        if (!target || settle++ < 2) {
          raf = requestAnimationFrame(wait)
          return
        }
        window.clearTimeout(timer)
        const to = toRect(target.getBoundingClientRect())
        const landed = target
        const move = image.animate([frame(rect, 0), frame(to, 14)], { duration: 950, easing: EASE, fill: 'forwards' })
        backdrop.animate({ opacity: [1, 0] }, { duration: 650, delay: 250, easing: 'ease-in-out', fill: 'forwards' })
        move.finished.then(() => {
          landed.removeAttribute('data-gallery-landing')
          if (!cancelled) galleryTransition.finish()
        })
      }
      raf = requestAnimationFrame(wait)
    }

    if (phase === 'returning' && !landing) {
      // Covers the page change; holds the cover where it was until the hall is ready.
      place(image, rect)
      backdrop.style.opacity = '1'
      image.style.borderRadius = '14px'
    }

    if (phase === 'returning' && landing) {
      window.clearTimeout(timer)
      const move = image.animate([frame(rect, 14), frame(landing, 0)], { duration: 850, easing: EASE, fill: 'forwards' })
      backdrop.animate({ opacity: [1, 0] }, { duration: 700, easing: 'ease-in-out', fill: 'forwards' })
      move.finished.then(() => {
        if (cancelled) return
        // Hand over to the canvas underneath, which shows the same picture.
        image.animate({ opacity: [1, 0] }, { duration: 120, fill: 'forwards' }).finished.then(() => !cancelled && galleryTransition.finish())
      })
    }

    return () => {
      cancelled = true
      cancelAnimationFrame(raf)
      window.clearTimeout(timer)
    }
  }, [state])

  if (state.phase === 'idle' || !state.src) return null
  return (
    <div className="gallery-transition" aria-hidden="true">
      <div ref={backdropRef} className="gallery-transition__backdrop" />
      <img ref={imageRef} className="gallery-transition__image" src={state.src} alt="" />
    </div>
  )
}
