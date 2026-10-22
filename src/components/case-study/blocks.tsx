import { useState, type ReactNode } from 'react'
import { Maximize2 } from 'lucide-react'
import type { Figure, Tone } from '../../data/types'
import { Media } from '../ui/Media'
import { ImageReveal, LineReveal, Reveal } from '../motion'
import { Lightbox } from './Lightbox'

/* ---------- Section shell + heading ---------- */

interface CaseSectionProps {
  id: string
  index: number
  label: string
  title?: readonly string[]
  theme?: 'light' | 'dark'
  children: ReactNode
}

export function CaseSection({ id, index, label, title, theme = 'light', children }: CaseSectionProps) {
  const headingId = `${id}-title`
  return (
    <section id={id} className={`section case-section theme-${theme}`} data-theme={theme} aria-labelledby={headingId}>
      <div className="container case-section__grid">
        <SectionHeading id={headingId} index={index} label={label} title={title} />
        <div className="case-section__body">{children}</div>
      </div>
    </section>
  )
}

export function SectionHeading({ id, index, label, title }: { id: string; index: number; label: string; title?: readonly string[] }) {
  return (
    <header className="case-heading">
      <Reveal>
        <p className="eyebrow">
          {String(index).padStart(2, '0')} — {label}
        </p>
      </Reveal>
      {title ? (
        <LineReveal as="h2" id={id} className="h2 case-heading__title" lines={title} />
      ) : (
        <h2 id={id} className="visually-hidden">
          {label}
        </h2>
      )}
    </header>
  )
}

/* ---------- Metadata ---------- */

export function ProjectMeta({ items }: { items: { label: string; value: string }[] }) {
  return (
    <dl className="project-meta">
      {items
        .filter((i) => i.value)
        .map((i) => (
          <div key={i.label} className="project-meta__item">
            <dt className="mono">{i.label}</dt>
            <dd>{i.value}</dd>
          </div>
        ))}
    </dl>
  )
}

/* ---------- Figures, captions, galleries ---------- */

interface FigureBlockProps {
  figure: Figure
  tone: Tone
  onOpen?: () => void
  label?: string
  sizes?: string
}

export function FigureBlock({ figure, tone, onOpen, label, sizes }: FigureBlockProps) {
  const media = (
    <ImageReveal className="figure-block__mask">
      <div>
        <Media visual={figure} tone={tone} sizes={sizes} />
      </div>
    </ImageReveal>
  )
  return (
    <figure className="figure-block">
      {label && <span className="mono figure-block__label">{label}</span>}
      {onOpen ? (
        <button type="button" className="figure-block__open" onClick={onOpen}>
          {media}
          <span className="figure-block__zoom" aria-hidden="true">
            <Maximize2 size={16} />
          </span>
          <span className="visually-hidden">Enlarge image{figure.caption ? `: ${figure.caption}` : ''}</span>
        </button>
      ) : (
        media
      )}
      {figure.caption && <Caption>{figure.caption}</Caption>}
    </figure>
  )
}

export function Caption({ children }: { children: ReactNode }) {
  return <figcaption className="caption">{children}</figcaption>
}

interface GalleryProps {
  figures: Figure[]
  tone: Tone
  layout?: 'stack' | 'grid' | 'feature'
}

/** Figures with a shared lightbox. 'feature' = first image wide, rest in a grid. */
export function Gallery({ figures, tone, layout = 'grid' }: GalleryProps) {
  const [open, setOpen] = useState<number | null>(null)
  if (figures.length === 0) return null
  return (
    <>
      <div className={`gallery gallery--${layout}`}>
        {figures.map((f, i) => (
          <FigureBlock
            key={i}
            figure={f}
            tone={tone}
            onOpen={() => setOpen(i)}
            sizes={layout === 'stack' || (layout === 'feature' && i === 0) ? '(min-width: 1024px) 70vw, 100vw' : '(min-width: 768px) 40vw, 100vw'}
          />
        ))}
      </div>
      <Lightbox figures={figures} index={open} tone={tone} onIndexChange={setOpen} onClose={() => setOpen(null)} />
    </>
  )
}

/* ---------- Comparison ---------- */

interface ComparisonProps {
  before: Figure
  after: Figure
  note: string
  tone: Tone
}

/** Side-by-side design comparison with explicit text labels (not colour alone). */
export function Comparison({ before, after, note, tone }: ComparisonProps) {
  const [open, setOpen] = useState<number | null>(null)
  const figures = [before, after]
  return (
    <div className="comparison">
      <div className="comparison__pair">
        <FigureBlock figure={before} tone={tone} label="Explored" onOpen={() => setOpen(0)} sizes="(min-width: 768px) 40vw, 100vw" />
        <FigureBlock figure={after} tone={tone} label="Chosen direction" onOpen={() => setOpen(1)} sizes="(min-width: 768px) 40vw, 100vw" />
      </div>
      <p className="comparison__note">{note}</p>
      <Lightbox figures={figures} index={open} tone={tone} onIndexChange={setOpen} onClose={() => setOpen(null)} />
    </div>
  )
}

/* ---------- Quote ---------- */

export function Quote({ text, attribution }: { text: string; attribution: string }) {
  return (
    <Reveal as="figure" className="quote">
      <blockquote>
        <p>“{text}”</p>
      </blockquote>
      <figcaption className="mono muted">— {attribution}</figcaption>
    </Reveal>
  )
}

/* ---------- Numbered list of titled items ---------- */

export function NumberedList({ items }: { items: { title: string; detail: string }[] }) {
  return (
    <Reveal as="ol" role="list" stagger className="numbered">
      {items.map((it, i) => (
        <li key={it.title} className="numbered__item">
          <span className="mono numbered__num">{String(i + 1).padStart(2, '0')}</span>
          <div>
            <h3 className="numbered__title">{it.title}</h3>
            <p className="muted">{it.detail}</p>
          </div>
        </li>
      ))}
    </Reveal>
  )
}
