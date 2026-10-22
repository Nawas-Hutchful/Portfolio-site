import { useRef, type PointerEvent } from 'react'
import { Link } from 'react-router'
import { ArrowUpRight } from 'lucide-react'
import type { Project } from '../../data/types'
import { Media } from '../ui/Media'
import { ImageReveal } from '../motion'
import { useFinePointer, useReducedMotion } from '../../hooks/useReducedMotion'
import './project-card.css'

export type CardSize = 'full' | 'large' | 'small'

interface ProjectCardProps {
  project: Project
  number: number
  size: CardSize
}

const MAX_TILT = 3 // degrees — keep it a whisper

export function ProjectCard({ project, number, size }: ProjectCardProps) {
  const frameRef = useRef<HTMLDivElement>(null)
  const finePointer = useFinePointer()
  const reduce = useReducedMotion()
  const canTilt = finePointer && !reduce

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = frameRef.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    el.style.setProperty('--ry', `${(x * MAX_TILT * 2).toFixed(2)}deg`)
    el.style.setProperty('--rx', `${(-y * MAX_TILT * 2).toFixed(2)}deg`)
  }
  const onLeave = () => {
    frameRef.current?.style.setProperty('--rx', '0deg')
    frameRef.current?.style.setProperty('--ry', '0deg')
  }

  const titleId = `project-${project.slug}`
  const sizes = size === 'full' ? '(min-width: 1440px) 1392px, 100vw' : '(min-width: 1024px) 50vw, 100vw'

  return (
    <article className={`project-card project-card--${size}`} aria-labelledby={titleId}>
      <div
        ref={frameRef}
        className="project-card__frame"
        onPointerMove={canTilt ? onMove : undefined}
        onPointerLeave={canTilt ? onLeave : undefined}
      >
        <ImageReveal className="project-card__mask">
          <div className="project-card__zoom">
            <Media visual={project.cover} tone={project.tone} sizes={sizes} />
          </div>
        </ImageReveal>
        <span className="project-card__badge" aria-hidden="true">
          <ArrowUpRight size={22} />
        </span>
      </div>

      <div className="project-card__body">
        <p className="project-card__meta mono">
          <span className="project-card__num">{String(number).padStart(2, '0')}</span>
          <span>{project.category}</span>
          <span aria-hidden="true">·</span>
          <span>{project.year}</span>
        </p>
        <h3 id={titleId} className="project-card__title">
          {/* The link's ::after stretches over the whole card, so the card is one target. */}
          <Link to={`/work/${project.slug}`} className="project-card__link">
            {project.title}
          </Link>
        </h3>
        <p className="project-card__summary">{project.summary}</p>
        {project.outcome && (
          <p className="project-card__outcome">
            <strong>{project.outcome.value}</strong> {project.outcome.label}
          </p>
        )}
        <p className="project-card__cta" aria-hidden="true">
          View case study <ArrowUpRight size={16} className="arrow-nudge" />
        </p>
      </div>
    </article>
  )
}
