import { ArrowUp } from 'lucide-react'
import { portfolio, visibleSocials } from '../../data/portfolio'
import './footer.css'

export function Footer() {
  const year = new Date().getFullYear()
  return (
    <footer className="footer theme-dark">
      <div className="container footer__inner">
        <p className="mono">
          © {year} {portfolio.name}
        </p>
        {visibleSocials.length > 0 && (
          <ul role="list" className="footer__links">
            {visibleSocials.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noreferrer" className="mono">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        )}
        <a href="#main" className="footer__top mono" onClick={(e) => {
          e.preventDefault()
          window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
          document.getElementById('main')?.focus({ preventScroll: true })
        }}>
          Back to top <ArrowUp size={14} aria-hidden />
        </a>
      </div>
    </footer>
  )
}
