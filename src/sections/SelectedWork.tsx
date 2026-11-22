import { useLayoutEffect, useMemo, useState } from 'react'
import { useLocation, useNavigationType } from 'react-router'
import { AnimatePresence, m } from 'motion/react'
import { projects, projectCategories } from '../data/projects'
import type { Project } from '../data/types'
import { ProjectCard, type CardSize } from '../components/projects/ProjectCard'
import { LineReveal, Reveal, ScrollTrigger } from '../components/motion'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { useWebGL } from '../hooks/useWebGL'
import { galleryReturn } from '../components/gallery/transition'
import { WorkGallery } from './WorkGallery'
import './selected-work.css'

type Filter = (typeof projectCategories)[number]

/**
 * Visual rhythm: featured projects take a full row; the rest pair up as a
 * large + small couple, alternating sides so the grid never feels stamped.
 */
function layout(list: Project[]): { project: Project; size: CardSize; align: 'left' | 'right' }[] {
  const out: { project: Project; size: CardSize; align: 'left' | 'right' }[] = []
  let pair: Project[] = []
  let flip = false
  const flush = () => {
    if (pair.length === 1) out.push({ project: pair[0], size: 'full', align: 'left' })
    if (pair.length === 2) {
      out.push({ project: pair[0], size: flip ? 'small' : 'large', align: 'left' })
      out.push({ project: pair[1], size: flip ? 'large' : 'small', align: 'right' })
      flip = !flip
    }
    pair = []
  }
  list.forEach((p) => {
    if (p.featured) {
      flush()
      out.push({ project: p, size: 'full', align: 'left' })
    } else {
      pair.push(p)
      if (pair.length === 2) flush()
    }
  })
  flush()
  return out
}

/**
 * The gallery hallway where it can run (WebGL, motion allowed); the card grid
 * otherwise, or if the hallway fails to build.
 */
export function SelectedWork() {
  const reduce = useReducedMotion()
  const webgl = useWebGL()
  const [failed, setFailed] = useState(false)
  if (webgl && !reduce && !failed) return <WorkGallery onFail={() => setFailed(true)} />
  return <WorkGrid />
}

function WorkGrid() {
  const [filter, setFilter] = useState<Filter>('All')
  const reduce = useReducedMotion()
  const { hash } = useLocation()
  const navigationType = useNavigationType()

  // Coming back from a case study lands on the work section.
  useLayoutEffect(() => {
    if (!galleryReturn.claim(hash, navigationType)) return
    document.getElementById('work')?.scrollIntoView({ block: 'start' })
    // Held for a couple of frames so ScrollManager doesn't scroll away first.
    requestAnimationFrame(() => requestAnimationFrame(() => galleryReturn.release()))
    // Only on arrival.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const visible = useMemo(() => layout(filter === 'All' ? projects : projects.filter((p) => p.category === filter)), [filter])
  const numberOf = (slug: string) => projects.findIndex((p) => p.slug === slug) + 1

  return (
    <section id="work" className="section work theme-dark" data-theme="dark" aria-labelledby="work-title">
      <div className="container">
        <header className="work__header">
          <div>
            <Reveal>
              <p className="eyebrow">02 — Selected work</p>
            </Reveal>
            <LineReveal as="h2" id="work-title" className="display work__title" lines={['Work that starts', 'with people.']} />
          </div>
          <Reveal className="work__aside">
            <p className="muted">
              {projects.length} projects across research, interaction design and design systems. Each one opens a full case study.
            </p>
            {projectCategories.length > 2 && (
              <div className="work__filters" role="group" aria-label="Filter projects by platform">
                {projectCategories.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className="work__filter"
                    aria-pressed={filter === c}
                    onClick={() => setFilter(c)}
                  >
                    {c}
                  </button>
                ))}
              </div>
            )}
          </Reveal>
        </header>

        <p className="visually-hidden" aria-live="polite">
          Showing {visible.length} {visible.length === 1 ? 'project' : 'projects'}
          {filter !== 'All' ? ` in ${filter}` : ''}
        </p>

        <m.ul role="list" className="work__list" layout={!reduce}>
          <AnimatePresence mode="popLayout" initial={false}>
            {visible.map(({ project, size, align }) => (
              <m.li
                key={project.slug}
                layout={!reduce}
                className={`work__item work__item--${size} work__item--${align}`}
                initial={reduce ? false : { opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                onLayoutAnimationComplete={() => ScrollTrigger.refresh()}
              >
                <ProjectCard project={project} number={numberOf(project.slug)} size={size} />
              </m.li>
            ))}
          </AnimatePresence>
        </m.ul>
      </div>
    </section>
  )
}
