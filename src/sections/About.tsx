import { Download } from 'lucide-react'
import { portfolio } from '../data/portfolio'
import { LineReveal, Reveal } from '../components/motion'
import { PhotoStack } from '../components/ui/PhotoStack'
import './about.css'

export function About() {
  const { about } = portfolio
  const isDev = import.meta.env.DEV

  return (
    <section id="about" className="section about theme-light" data-theme="light" aria-labelledby="about-title">
      <div className="container about__grid">
        <div className="about__media">
          <Reveal>
            <PhotoStack front={about.photos.front} back={about.photos.back} className="about__photos" />
          </Reveal>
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
