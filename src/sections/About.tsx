import { useState } from 'react'
import { Download } from 'lucide-react'
import { portfolio } from '../data/portfolio'
import { ImageReveal, LineReveal, Parallax, Reveal } from '../components/motion'
import './about.css'

function Portrait() {
  const { portrait } = portfolio.about
  const [failed, setFailed] = useState(false)

  if (portrait.src && !failed) {
    return (
      <img
        src={portrait.src}
        alt={portrait.alt}
        width={portrait.width}
        height={portrait.height}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
      />
    )
  }
  // PLACEHOLDER portrait: replace by setting about.portrait.src in src/data/portfolio.ts
  return (
    <div className="about__portrait-fallback" role="img" aria-label="Portrait placeholder">
      <span className="about__portrait-mono" aria-hidden="true">
        {portfolio.monogram}
      </span>
      <span className="mono about__portrait-note" aria-hidden="true">
        Portrait — replace me
      </span>
    </div>
  )
}

export function About() {
  const { about } = portfolio
  const isDev = import.meta.env.DEV

  return (
    <section id="about" className="section about theme-light" data-theme="light" aria-labelledby="about-title">
      <div className="container about__grid">
        <div className="about__media">
          <ImageReveal className="about__frame">
            {/* separate wrappers: the reveal scales one element, parallax moves another */}
            <div>
              <Parallax amount={10} className="about__parallax">
                <div className="about__portrait" style={{ aspectRatio: `${about.portrait.width} / ${about.portrait.height}` }}>
                  <Portrait />
                </div>
              </Parallax>
            </div>
          </ImageReveal>
          {portfolio.location && <p className="mono muted about__location">Based in {portfolio.location}</p>}
        </div>

        <div className="about__content">
          <Reveal>
            <p className="eyebrow">04 — About</p>
          </Reveal>
          <LineReveal as="h2" id="about-title" className="h2 about__title" lines={['A designer who', 'listens first.']} />
          <Reveal stagger className="prose about__bio">
            {about.bio.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </Reveal>
          {portfolio.cvUrl && (
            <Reveal>
              <a href={portfolio.cvUrl} className="btn btn--secondary about__cv" download>
                <span>Download CV</span>
                <Download size={18} aria-hidden />
              </a>
            </Reveal>
          )}
        </div>

        <div className="about__details">
          <Reveal className="about__block">
            <h3 className="mono about__label">Principles</h3>
            <ul role="list" className="about__principles">
              {about.principles.map((p) => (
                <li key={p.title}>
                  <p className="about__principle">{p.title}</p>
                  <p className="muted">{p.detail}</p>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal className="about__block">
            <h3 className="mono about__label">Capabilities</h3>
            <dl className="about__caps">
              {about.capabilityGroups.map((g) => (
                <div key={g.title}>
                  <dt>{g.title}</dt>
                  <dd className="muted">{g.items.join(', ')}</dd>
                </div>
              ))}
            </dl>
          </Reveal>

          <Reveal className="about__block">
            <h3 className="mono about__label">Tools</h3>
            <ul role="list" className="about__tools">
              {about.tools.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </Reveal>

          {(about.experience.length > 0 || isDev) && (
            <Reveal className="about__block">
              <h3 className="mono about__label">Experience</h3>
              {about.experience.length > 0 ? (
                <ul role="list" className="about__timeline">
                  {about.experience.map((e) => (
                    <li key={`${e.org}-${e.period}`}>
                      <span className="mono muted">{e.period}</span>
                      <span>
                        {e.role}, {e.org}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="placeholder-note">Dev only: add roles in src/data/portfolio.ts</p>
              )}
            </Reveal>
          )}

          {(about.education.length > 0 || isDev) && (
            <Reveal className="about__block">
              <h3 className="mono about__label">Education</h3>
              {about.education.length > 0 ? (
                <ul role="list" className="about__timeline">
                  {about.education.map((e) => (
                    <li key={`${e.org}-${e.period}`}>
                      <span className="mono muted">{e.period}</span>
                      <span>
                        {e.title}, {e.org}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="placeholder-note">Dev only: add education in src/data/portfolio.ts</p>
              )}
            </Reveal>
          )}
        </div>
      </div>
    </section>
  )
}
