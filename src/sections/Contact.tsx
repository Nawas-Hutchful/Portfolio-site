import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Check, Copy, Download } from 'lucide-react'
import { portfolio, visibleSocials } from '../data/portfolio'
import { LineReveal, Reveal } from '../components/motion'
import { HeroRing } from '../components/hero-ring/HeroRing'
import './contact.css'

export function Contact() {
  const [copied, setCopied] = useState<'idle' | 'copied' | 'failed'>('idle')
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(portfolio.email)
      setCopied('copied')
    } catch {
      setCopied('failed')
    }
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setCopied('idle'), 2400)
  }

  return (
    <section id="contact" className="section contact theme-dark" data-theme="dark" aria-labelledby="contact-title">
      <div className="contact__ambient" aria-hidden="true" />
      <HeroRing variant="outro" className="contact__ring" />
      <div className="contact__scrim" aria-hidden="true" />
      <div className="container">
        <Reveal>
          <p className="eyebrow">05 — Contact</p>
        </Reveal>
        <LineReveal as="h2" id="contact-title" className="display contact__title" lines={portfolio.contact.headline} />

        <div className="contact__grid">
          <Reveal className="contact__body">
            <p className="lead">{portfolio.contact.body}</p>
          </Reveal>

          <Reveal className="contact__actions">
            <a href={`mailto:${portfolio.email}`} className="contact__email">
              <span className="mono muted">Email me</span>
              <span className="contact__email-row">
                <span className="contact__email-address">{portfolio.email}</span>
                <span className="contact__email-icon" aria-hidden="true">
                  <ArrowUpRight size={28} className="arrow-nudge" />
                </span>
              </span>
            </a>

            <div className="contact__secondary">
              <button type="button" className="btn btn--secondary" onClick={copy}>
                {copied === 'copied' ? <Check size={18} aria-hidden /> : <Copy size={18} aria-hidden />}
                <span>{copied === 'copied' ? 'Copied' : 'Copy email'}</span>
              </button>
              <span className="contact__status mono" role="status">
                {copied === 'copied' && 'Email address copied to clipboard'}
                {copied === 'failed' && 'Copy failed — select the address above instead'}
              </span>
            </div>

            {visibleSocials.length > 0 && (
              <ul role="list" className="contact__socials">
                {visibleSocials.map((s) => (
                  <li key={s.label}>
                    <a href={s.href} target="_blank" rel="noreferrer">
                      {s.label}
                      <ArrowUpRight size={16} className="arrow-nudge" aria-hidden />
                      <span className="visually-hidden"> (opens in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
            )}

            {portfolio.cvUrl && (
              <div className="contact__cv">
                <div className="contact__cv-text">
                  <h3 className="mono muted contact__cv-label">CV / Resume</h3>
                  <p>A one-page summary of my skills, process and selected work.</p>
                </div>
                <a href={portfolio.cvUrl} className="btn btn--secondary" download>
                  <Download size={18} aria-hidden />
                  <span>Download CV</span>
                  <span className="visually-hidden"> (PDF)</span>
                </a>
              </div>
            )}
          </Reveal>
        </div>
      </div>
    </section>
  )
}
