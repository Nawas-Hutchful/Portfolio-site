import { portfolio } from '../data/portfolio'
import { LineReveal, Reveal, SectionCurtain } from '../components/motion'
import './philosophy.css'

export function Philosophy() {
  const { philosophy } = portfolio
  return (
    <SectionCurtain id="approach" theme="light" className="philosophy" labelledBy="approach-title">
      <div className="container">
        <Reveal>
          <p className="eyebrow">01 — Approach</p>
        </Reveal>
        <LineReveal as="h2" id="approach-title" className="display philosophy__statement" lines={philosophy.statement} />

        <div className="philosophy__grid">
          <Reveal className="philosophy__body">
            <p className="lead">{philosophy.body}</p>
          </Reveal>

          <div className="philosophy__caps">
            <h3 className="mono muted philosophy__caps-title">What I bring</h3>
            <Reveal as="ol" role="list" stagger className="philosophy__list">
              {philosophy.capabilities.map((c, i) => (
                <li key={c.title} className="philosophy__item">
                  <span className="mono philosophy__num">{String(i + 1).padStart(2, '0')}</span>
                  <div>
                    <p className="philosophy__cap">{c.title}</p>
                    <p className="muted philosophy__detail">{c.detail}</p>
                  </div>
                </li>
              ))}
            </Reveal>
          </div>
        </div>
      </div>
    </SectionCurtain>
  )
}
