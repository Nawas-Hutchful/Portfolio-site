import { useEffect, type ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { getNextProject, getProject } from '../data/projects'
import type { Project } from '../data/types'
import { portfolio } from '../data/portfolio'
import { Media } from '../components/ui/Media'
import { LineReveal, Reveal, ScrollProgress } from '../components/motion'
import { CaseSection, Comparison, Gallery, NumberedList, ProjectMeta, Quote } from '../components/case-study/blocks'
import NotFoundPage from './NotFoundPage'
import { galleryReturn, galleryTransition, toRect } from '../components/gallery/transition'
import '../components/case-study/case-study.css'

interface SectionDef {
  id: string
  label: string
  title?: readonly string[]
  theme?: 'light' | 'dark'
  content: ReactNode
}

/** Builds the case-study narrative from data. Optional parts are skipped, and numbering follows. */
function buildSections(p: Project): SectionDef[] {
  const cs = p.caseStudy
  const sections: (SectionDef | false)[] = [
    {
      id: 'overview',
      label: 'Overview',
      title: ['Overview'],
      content: (
        <Reveal className="prose prose--lead">
          <p>{cs.overview}</p>
        </Reveal>
      ),
    },
    {
      id: 'problem',
      label: 'Problem',
      content: (
        <div className="case-problem">
          <LineReveal as="p" className="case-problem__statement" lines={[cs.problem.statement]} />
          <Reveal className="prose">
            <p>{cs.problem.detail}</p>
          </Reveal>
        </div>
      ),
    },
    {
      id: 'users',
      label: 'Users & context',
      title: ['Who it’s for'],
      content: (
        <>
          <Reveal className="prose">
            <p>{cs.users.summary}</p>
          </Reveal>
          <Reveal as="ul" role="list" stagger className="case-cards">
            {cs.users.segments.map((s) => (
              <li key={s.name} className="case-card">
                <h3 className="case-card__title">{s.name}</h3>
                <p className="muted">{s.context}</p>
              </li>
            ))}
          </Reveal>
        </>
      ),
    },
    {
      id: 'research',
      label: 'Research',
      title: ['Research approach', 'and findings'],
      content: (
        <>
          <Reveal className="prose">
            <p>{cs.research.approach}</p>
          </Reveal>
          <Reveal as="ul" role="list" stagger className="chips" y={12}>
            {cs.research.methods.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </Reveal>
          <NumberedList items={cs.research.findings} />
        </>
      ),
    },
    {
      id: 'challenges',
      label: 'Design challenges',
      title: ['Key design challenges'],
      content: <NumberedList items={cs.challenges} />,
    },
    {
      id: 'flows',
      label: 'Flows & IA',
      title: ['User flows and', 'information architecture'],
      content: (
        <>
          <Reveal className="prose">
            <p>{cs.flows.summary}</p>
          </Reveal>
          <Gallery figures={cs.flows.figures} tone={p.tone} layout="stack" />
        </>
      ),
    },
    {
      id: 'exploration',
      label: 'Exploration',
      title: ['Wireframes and', 'exploration'],
      content: (
        <>
          <Reveal className="prose">
            <p>{cs.exploration.summary}</p>
          </Reveal>
          {cs.exploration.comparison && <Comparison {...cs.exploration.comparison} tone={p.tone} />}
          <Gallery figures={cs.exploration.figures} tone={p.tone} layout="grid" />
        </>
      ),
    },
    {
      id: 'final-design',
      label: 'Final design',
      title: ['Final interface', 'and interactions'],
      theme: 'dark',
      content: (
        <>
          <Reveal className="prose">
            <p>{cs.finalDesign.summary}</p>
          </Reveal>
          <Reveal as="ul" role="list" stagger className="case-cards case-cards--plain">
            {cs.finalDesign.highlights.map((h) => (
              <li key={h.title} className="case-card">
                <h3 className="case-card__title">{h.title}</h3>
                <p className="muted">{h.detail}</p>
              </li>
            ))}
          </Reveal>
          <Gallery figures={cs.finalDesign.figures} tone={p.tone} layout="feature" />
        </>
      ),
    },
    !!cs.validation && {
      id: 'validation',
      label: 'Validation',
      title: ['Validation and results'],
      content: (
        <>
          <Reveal className="prose">
            <p>{cs.validation!.summary}</p>
          </Reveal>
          {cs.validation!.outcomes.length > 0 && (
            <Reveal as="dl" stagger className="outcomes">
              {cs.validation!.outcomes.map((o) => (
                <div key={o.label} className="outcome">
                  <dt className="outcome__value">{o.value}</dt>
                  <dd>
                    {o.label}
                    <span className="mono muted outcome__source">Source: {o.source}</span>
                  </dd>
                </div>
              ))}
            </Reveal>
          )}
          {cs.quote && <Quote {...cs.quote} />}
        </>
      ),
    },
    {
      id: 'lessons',
      label: 'Lessons learned',
      title: ['What I learned'],
      content: (
        <Reveal as="ul" role="list" stagger className="lessons">
          {cs.lessons.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </Reveal>
      ),
    },
  ]
  return sections.filter((s): s is SectionDef => Boolean(s))
}

/**
 * Hands this page's cover to the gallery transition, so going back to the work
 * section zooms out of the same frame. Only when the cover is on screen.
 */
function carryCoverBack(slug: string) {
  const media = document.querySelector(`[data-gallery-target="${slug}"] .case-hero__media`)
  if (!media) return
  const r = media.getBoundingClientRect()
  if (r.bottom <= 0 || r.top >= window.innerHeight) return
  galleryTransition.returnFrom(slug, toRect(r))
}

export default function CaseStudyPage() {
  const { slug } = useParams()
  const project = getProject(slug)

  // Remembered so the work section can put the visitor back in front of this project.
  useEffect(() => {
    if (project) galleryReturn.setLastViewed(project.slug)
  }, [project])

  if (!project) return <NotFoundPage />

  const cs = project.caseStudy
  const next = getNextProject(project.slug)
  const sections = buildSections(project)

  return (
    <article className="case" key={project.slug}>
      <title>{`${project.title} — Case study — ${portfolio.name}`}</title>
      <meta name="description" content={project.summary} />
      <meta property="og:title" content={`${project.title} — ${portfolio.name}`} />
      <meta property="og:description" content={project.summary} />
      <ScrollProgress />

      <header className="case-hero theme-dark" data-theme="dark" id="case-top">
        <div className="container">
          <Link to="/#work" className="case-hero__back" onClick={() => carryCoverBack(project.slug)}>
            <ArrowLeft size={16} aria-hidden /> All work
          </Link>
          <p className="eyebrow case-hero__eyebrow">
            {project.category} · {project.year}
          </p>
          <LineReveal as="h1" className="display case-hero__title" lines={[project.title]} />
          <Reveal className="case-hero__intro">
            <p className="lead">{project.summary}</p>
            {project.isPlaceholder && (
              <p className="placeholder-note">Placeholder case study — sample content, not a real project</p>
            )}
          </Reveal>
          <Reveal>
            <ProjectMeta
              items={[
                { label: 'Role', value: project.role },
                { label: 'Timeline', value: cs.timeline },
                { label: 'Team', value: cs.team },
                { label: 'Platform', value: cs.platform },
                { label: 'Tools', value: project.tools.join(', ') },
              ]}
            />
          </Reveal>
        </div>
        <div className="container case-hero__cover" data-gallery-target={project.slug}>
          <Media visual={project.cover} tone={project.tone} priority sizes="(min-width: 1440px) 1392px, 100vw" className="case-hero__media" />
        </div>
      </header>

      {sections.map((s, i) => (
        <CaseSection key={s.id} id={s.id} index={i + 1} label={s.label} title={s.title} theme={s.theme}>
          {s.content}
        </CaseSection>
      ))}

      <nav className="case-next theme-dark" data-theme="dark" aria-label="More work">
        <div className="container">
          <p className="eyebrow">Next project</p>
          <Link to={`/work/${next.slug}`} className="case-next__link">
            <span className="case-next__title">{next.title}</span>
            <span className="case-next__icon" aria-hidden="true">
              <ArrowUpRight size={32} className="arrow-nudge" />
            </span>
          </Link>
          <p className="muted case-next__summary">{next.summary}</p>
          <Link to="/#work" className="btn btn--ghost case-next__back">
            <ArrowLeft size={16} aria-hidden />
            <span>Back to all work</span>
          </Link>
        </div>
      </nav>
    </article>
  )
}
