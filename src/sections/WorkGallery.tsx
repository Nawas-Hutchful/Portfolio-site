import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from 'react'
import { useLocation, useNavigate, useNavigationType } from 'react-router'
import { ArrowUpRight } from 'lucide-react'
import { projects } from '../data/projects'
import { asset } from '../data/asset'
import { Art } from '../components/ui/Art'
import { coverCanvas } from '../components/gallery/coverImage'
import { SCROLL_PER_FRAME, hallLayout, nearestStation } from '../components/gallery/galleryLayout'
import { galleryReturn, galleryTransition } from '../components/gallery/transition'
import type { GalleryScene } from '../components/gallery/galleryScene'
import './work-gallery.css'

const layout = hallLayout(projects.length)
const pad = (n: number) => String(n).padStart(2, '0')

/** Scroll position at which a project's frame is the current one. */
function stationTop(section: HTMLElement, index: number) {
  const top = section.getBoundingClientRect().top + window.scrollY
  const range = section.offsetHeight - window.innerHeight
  return top + layout.stations[index] * range
}

/**
 * Selected work as a gallery hallway. Scrolling walks along a curved corridor
 * where each project hangs as a lit, framed artwork; selecting one turns to it
 * and zooms in until the case study takes over. Coming back zooms out of the
 * same frame. The section falls back to the card grid when it can't run
 * (see SelectedWork).
 */
export function WorkGallery({ onFail }: { onFail: () => void }) {
  const sectionRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const sourcesRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<GalleryScene | null>(null)
  const busyRef = useRef(false)
  const returningRef = useRef<string | null>(null)
  const failRef = useRef(onFail)
  const [ready, setReady] = useState(false)
  const [current, setCurrent] = useState(0)
  const [hover, setHover] = useState(-1)
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()
  const navigationType = useNavigationType()
  const { hash } = useLocation()

  useEffect(() => {
    failRef.current = onFail
  })

  // Coming back from a case study: stand in front of that project's frame
  // before the first paint, so the page never flashes the top of the hall.
  useLayoutEffect(() => {
    const slug = galleryReturn.claim(hash, navigationType)
    const index = projects.findIndex((p) => p.slug === slug)
    const section = sectionRef.current
    if (slug && index >= 0 && section) {
      returningRef.current = slug
      setCurrent(index)
      window.scrollTo({ top: stationTop(section, index), behavior: 'instant' })
    } else if (slug) galleryReturn.release()
    // Only on arrival.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Build the hall: draw every cover, then load three.js and the scene.
  useEffect(() => {
    let cancelled = false
    const canvas = canvasRef.current
    const sources = sourcesRef.current
    if (!canvas || !sources) return

    const build = async () => {
      await document.fonts?.ready
      const images = await Promise.all(
        projects.map((p) => coverCanvas(p.cover, sources.querySelector<SVGSVGElement>(`[data-cover="${p.slug}"] svg`))),
      )
      const { createGalleryScene } = await import('../components/gallery/galleryScene')
      if (cancelled) return
      images.forEach((img, i) => galleryTransition.rememberCover(projects[i].slug, img.toDataURL('image/jpeg', 0.9)))
      const scene = createGalleryScene(
        canvas,
        projects.map((p, i) => ({
          slug: p.slug,
          number: pad(i + 1),
          title: p.title,
          meta: `${p.category} · ${p.year}`,
          image: images[i],
        })),
      )
      sceneRef.current = scene
      setReady(true)
    }

    let started = false
    const start = () => {
      if (started || cancelled) return
      started = true
      build().catch(() => {
        if (cancelled) return
        galleryReturn.release()
        galleryTransition.finish()
        failRef.current()
      })
    }

    // Building the hall is heavy (covers, three.js, lighting), so it stays out of the
    // page's first load: it starts once the page has loaded and the hero has finished
    // its entrance, or as the visitor nears the hall, whichever comes first. Arriving
    // straight at the hall (back from a case study, or a #work link) builds it at once.
    let idle = 0
    let timer = 0
    let io: IntersectionObserver | null = null
    const whenQuiet = () => {
      timer = window.setTimeout(() => {
        if (typeof window.requestIdleCallback === 'function') idle = window.requestIdleCallback(start, { timeout: 2000 })
        else start()
      }, 2500)
    }
    if (returningRef.current || hash === '#work') start()
    else {
      io = new IntersectionObserver(([entry]) => entry.isIntersecting && start(), { rootMargin: '150% 0px' })
      if (sectionRef.current) io.observe(sectionRef.current)
      if (document.readyState === 'complete') whenQuiet()
      else window.addEventListener('load', whenQuiet, { once: true })
    }

    return () => {
      cancelled = true
      io?.disconnect()
      window.removeEventListener('load', whenQuiet)
      window.clearTimeout(timer)
      if (idle) window.cancelIdleCallback(idle)
      sceneRef.current?.dispose()
      sceneRef.current = null
      document.documentElement.style.removeProperty('overflow')
      galleryReturn.release()
    }
    // Built once per visit to the page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Scroll walks the hall.
  useEffect(() => {
    const section = sectionRef.current
    const scene = sceneRef.current
    if (!ready || !section || !scene) return
    let frame = 0
    const update = () => {
      frame = 0
      const rect = section.getBoundingClientRect()
      const range = section.offsetHeight - window.innerHeight
      const p = Math.min(1, Math.max(0, -rect.top / (range || 1)))
      section.style.setProperty('--walk', p.toFixed(3))
      if (!busyRef.current) {
        scene.setProgress(p)
        setCurrent(nearestStation(layout.stations, p))
      }
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    const onResize = () => {
      scene.resize()
      onScroll()
    }
    update()
    if (!returningRef.current) scene.setProgress(scene.walked(), true)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)
    const io = new IntersectionObserver(([entry]) => scene.setActive(entry.isIntersecting))
    io.observe(section)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      io.disconnect()
      scene.setActive(false)
    }
  }, [ready])

  // Back from a case study: start inside the frame and pull back out to the hall.
  useEffect(() => {
    const scene = sceneRef.current
    const slug = returningRef.current
    if (!ready || !scene || !slug) return
    returningRef.current = null
    const index = projects.findIndex((p) => p.slug === slug)
    busyRef.current = true
    setBusy(true)
    scene.setProgress(layout.stations[index], true)
    scene.showZoomed(index)
    scene.setActive(true)
    const run = async () => {
      if (galleryTransition.isReturning(slug)) {
        // Wait a frame so the canvas has drawn the zoomed view under the overlay.
        await new Promise(requestAnimationFrame)
        await galleryTransition.land(scene.screenRect(index))
      }
      await scene.close(index)
    }
    run().finally(() => {
      busyRef.current = false
      setBusy(false)
      galleryReturn.release()
    })
  }, [ready])

  // The case study code loads while the visitor looks around, so the zoom lands on a ready page.
  useEffect(() => {
    if (!ready) return
    const preload = () => void import('../pages/CaseStudyPage')
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(preload, { timeout: 3000 })
      return () => window.cancelIdleCallback(id)
    }
    const id = window.setTimeout(preload, 1500)
    return () => window.clearTimeout(id)
  }, [ready])

  const open = useCallback(
    async (index: number) => {
      const scene = sceneRef.current
      if (!scene || busyRef.current) return
      const slug = projects[index].slug
      busyRef.current = true
      setBusy(true)
      setHover(-1)
      try {
        document.documentElement.style.overflow = 'hidden'
        await scene.open(index)
        galleryTransition.open(slug, scene.screenRect(index))
        navigate(`/work/${slug}`)
      } catch {
        busyRef.current = false
        setBusy(false)
        document.documentElement.style.removeProperty('overflow')
      }
    },
    [navigate],
  )

  /* Pointer: hover lifts a frame and brightens its light; a click opens it. */
  const toNdc = (e: { clientX: number; clientY: number }) => {
    const r = canvasRef.current!.getBoundingClientRect()
    return [((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1] as const
  }
  const onPointerMove = (e: PointerEvent) => {
    const scene = sceneRef.current
    if (!scene || busyRef.current) return
    const [x, y] = toNdc(e)
    if (e.pointerType === 'mouse') scene.setPointer(x, y)
    const i = scene.pick(x, y)
    scene.setHover(i)
    setHover(i)
  }
  const onPointerLeave = () => {
    sceneRef.current?.setPointer(null)
    sceneRef.current?.setHover(-1)
    setHover(-1)
  }
  const onClick = (e: MouseEvent) => {
    const scene = sceneRef.current
    if (!scene || busyRef.current) return
    const i = scene.pick(...toNdc(e))
    if (i >= 0) open(i)
  }

  /** Index links: a plain click walks there and opens it; modified clicks keep their browser meaning. */
  const onIndexClick = (e: MouseEvent, index: number) => {
    if (!ready || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
    e.preventDefault()
    open(index)
  }

  const shown = projects[hover >= 0 ? hover : current]
  const shownIndex = hover >= 0 ? hover : current

  return (
    <section
      ref={sectionRef}
      id="work"
      className={`work-gallery theme-light ${ready ? 'is-ready' : ''} ${busy ? 'is-busy' : ''}`}
      data-theme="light"
      aria-labelledby="work-title"
      style={{ '--frames': projects.length, '--per-frame': SCROLL_PER_FRAME } as CSSProperties}
    >
      <div className="work-gallery__stage">
        <canvas
          ref={canvasRef}
          className={`work-gallery__canvas ${hover >= 0 ? 'is-pointing' : ''}`}
          aria-hidden="true"
          onPointerMove={onPointerMove}
          onPointerLeave={onPointerLeave}
          onClick={onClick}
        />

        <header className="work-gallery__intro container">
          <p className="eyebrow">02 — Selected work</p>
          <h2 id="work-title" className="display work-gallery__title">
            Work that starts
            <br /> with people.
          </h2>
          <p className="work-gallery__hint mono">Scroll to walk the gallery · Select a work to open it</p>
        </header>

        <div className="work-gallery__hud container">
          <div className="work-gallery__now" aria-hidden="true">
            <p className="mono work-gallery__now-meta">
              <span>{pad(shownIndex + 1)}</span> / {pad(projects.length)} · {shown.category} · {shown.year}
            </p>
            <p className="work-gallery__now-title">{shown.title}</p>
            <p className="work-gallery__now-summary">{shown.summary}</p>
          </div>

          <nav className="work-gallery__index" aria-label="Projects in the gallery">
            <ol role="list">
              {projects.map((p, i) => (
                <li key={p.slug}>
                  <a
                    href={asset(`/work/${p.slug}`)}
                    className="work-gallery__link"
                    aria-current={i === current ? 'true' : undefined}
                    onClick={(e) => onIndexClick(e, i)}
                  >
                    <span className="mono">{pad(i + 1)}</span>
                    <span className="work-gallery__link-title">{p.title}</span>
                    <ArrowUpRight size={16} aria-hidden="true" className="work-gallery__link-icon" />
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </div>

        <div className="work-gallery__veil" aria-hidden="true" />
      </div>

      {/* The placeholder artwork, rendered once so the hall can hang it (also the fallback for a cover image that fails). */}
      <div ref={sourcesRef} className="work-gallery__sources" aria-hidden="true">
        {projects.map((p) => (
          <div key={p.slug} data-cover={p.slug}>
            <Art variant={p.cover.art} tone={p.tone} />
          </div>
        ))}
      </div>
    </section>
  )
}
