import { portfolio } from '../data/portfolio'
import { ButtonLink } from '../components/ui/Button'

export default function NotFoundPage() {
  return (
    <section className="section theme-dark" data-theme="dark" style={{ minHeight: '80vh', display: 'grid', alignItems: 'center' }}>
      <title>{`Page not found — ${portfolio.name}`}</title>
      <meta name="robots" content="noindex" />
      <div className="container" style={{ display: 'grid', gap: 'var(--space-6)', paddingTop: 'var(--nav-height)' }}>
        <p className="eyebrow">404</p>
        <h1 className="display" style={{ fontSize: 'var(--text-display)' }}>
          This page doesn’t exist.
        </h1>
        <p className="lead">The link may be out of date. The work is still here.</p>
        <div>
          <ButtonLink to="/#work">See selected work</ButtonLink>
        </div>
      </div>
    </section>
  )
}
