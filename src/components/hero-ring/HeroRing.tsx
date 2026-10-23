import { useEffect, useRef, useState } from 'react'
import { useFinePointer, useReducedMotion } from '../../hooks/useReducedMotion'
import { gsap } from '../motion/gsap'
import type { RingScene } from './ringScene'
import './hero-ring.css'

interface HeroRingProps {
  /** Called once the ring starts its entrance (or as soon as we know it can't). */
  onReady?: () => void
  className?: string
}

function canUseWebGL() {
  try {
    const c = document.createElement('canvas')
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

/**
 * Decorative 3D rings for the hero. three.js is loaded after first paint so
 * it never delays the headline; without WebGL a CSS ring is shown instead.
 */
export function HeroRing({ onReady, className = '' }: HeroRingProps) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const sceneRef = useRef<RingScene | null>(null)
  const readyRef = useRef(onReady)
  const [webgl] = useState(canUseWebGL)
  const [status, setStatus] = useState<'loading' | 'ready' | 'fallback'>(webgl ? 'loading' : 'fallback')
  const reduce = useReducedMotion()
  const finePointer = useFinePointer()

  useEffect(() => {
    readyRef.current = onReady
  })

  // Create the scene once; reduced motion is read at creation time.
  useEffect(() => {
    let cancelled = false
    const ready = () => readyRef.current?.()

    if (!webgl) {
      ready()
      return
    }

    import('./ringScene')
      .then(({ createRingScene }) => {
        if (cancelled || !canvasRef.current) return
        const scene = createRingScene(canvasRef.current)
        sceneRef.current = scene
        if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) scene.showFinal()
        else scene.playEntrance()
        setStatus('ready')
        ready()
      })
      .catch(() => {
        if (cancelled) return
        setStatus('fallback')
        ready()
      })

    return () => {
      cancelled = true
      sceneRef.current?.dispose()
      sceneRef.current = null
    }
  }, [webgl])

  // Keep the canvas sharp when the hero resizes.
  useEffect(() => {
    const wrap = wrapRef.current
    if (!wrap || status !== 'ready' || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => sceneRef.current?.resize())
    ro.observe(wrap)
    return () => ro.disconnect()
  }, [status])

  // Scroll zoom: the rings grow while the hero scrolls away and shrink back
  // on the way up. Scrubbed, so it tracks the scrollbar exactly.
  useEffect(() => {
    const hero = wrapRef.current?.parentElement
    if (!hero || status !== 'ready' || reduce) return
    const proxy = { p: 0 }
    const tween = gsap.to(proxy, {
      p: 1,
      ease: 'none',
      onUpdate: () => sceneRef.current?.setScroll(proxy.p),
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.5 },
    })
    return () => {
      tween.scrollTrigger?.kill()
      tween.kill()
      sceneRef.current?.setScroll(0)
    }
  }, [status, reduce])

  // Gentle cursor follow: mouse/trackpad only, never with reduced motion,
  // and only while the hero is on screen.
  useEffect(() => {
    const wrap = wrapRef.current
    if (!wrap || status !== 'ready' || reduce || !finePointer) return

    let inView = true
    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      if (!inView) sceneRef.current?.setPointer(0, 0)
    })
    io.observe(wrap)

    const onMove = (e: PointerEvent) => {
      if (!inView || e.pointerType !== 'mouse') return
      const x = (e.clientX / window.innerWidth) * 2 - 1
      const y = (e.clientY / window.innerHeight) * 2 - 1
      sceneRef.current?.setPointer(x, y)
    }
    const onLeave = () => sceneRef.current?.setPointer(0, 0)

    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    return () => {
      io.disconnect()
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
    }
  }, [status, reduce, finePointer])

  return (
    <div ref={wrapRef} className={`hero-ring is-${status} ${className}`} aria-hidden="true">
      <canvas ref={canvasRef} className="hero-ring__canvas" />
      {status === 'fallback' && (
        <div className="hero-ring__fallback">
          <span />
          <span />
        </div>
      )}
    </div>
  )
}
