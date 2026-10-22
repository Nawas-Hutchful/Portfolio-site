import { useMemo, useState } from 'react'
import { AnimatePresence, m } from 'motion/react'
import { projects, projectCategories } from '../data/projects'
import type { Project } from '../data/types'
import { ProjectCard, type CardSize } from '../components/projects/ProjectCard'
import { LineReveal, Reveal, ScrollTrigger } from '../components/motion'
import { useReducedMotion } from '../hooks/useReducedMotion'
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

export function SelectedWork() {
  const [filter, setFilter] = useState<Filter>('All')
  const reduce = useReducedMotion()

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
