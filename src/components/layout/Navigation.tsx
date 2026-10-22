import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { AnimatePresence, m } from 'motion/react'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { portfolio } from '../../data/portfolio'
import { useActiveSection } from '../../hooks/useActiveSection'
import { useFocusTrap } from '../../hooks/useFocusTrap'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import './navigation.css'

const LINKS = [
  { id: 'work', label: 'Work' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
]

export function Navigation() {
  const { pathname } = useLocation()
  const { id: activeId, theme } = useActiveSection()
  const reduce = useReducedMotion()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const panelRef = useRef<HTMLDivElement>(null)

  const close = useCallback(() => setOpen(false), [])
  useFocusTrap(panelRef, open, close)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Menu links close the menu themselves; also close it if the viewport grows past the mobile breakpoint.
  useEffect(() => {
    const mql = window.matchMedia?.('(min-width: 768px)')
    const onChange = (e: MediaQueryListEvent) => e.matches && close()
    mql?.addEventListener('change', onChange)
    return () => mql?.removeEventListener('change', onChange)
  }, [close])

  const isHome = pathname === '/'
  const isActive = (id: string) => (isHome ? activeId === id : id === 'work' && pathname.startsWith('/work/'))

  return (
    <header className={`nav nav--${theme} ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="nav__bar container">
        <Link to="/" className="nav__brand" aria-label={`${portfolio.name}, home`}>
          <span className="nav__monogram" aria-hidden="true">
            {portfolio.monogram}
          </span>
          <span className="nav__name">{portfolio.name}</span>
        </Link>

        <nav aria-label="Primary" className="nav__links">
          <ul role="list">
            {LINKS.map((l) => (
              <li key={l.id}>
                <Link to={`/#${l.id}`} className="nav__link" aria-current={isActive(l.id) ? 'location' : undefined}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="nav__end">
          {portfolio.availability.open && (
            <span className="nav__status">
              <span className="nav__status-dot" aria-hidden="true" />
              {portfolio.availability.label}
            </span>
          )}
          <button
            type="button"
            className="nav__toggle"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen(true)}
          >
            <Menu size={20} aria-hidden />
            <span className="visually-hidden">Open menu</span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <m.div
            ref={panelRef}
            id="mobile-menu"
            className="nav__overlay theme-dark"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={reduce ? { opacity: 0 } : { opacity: 0, clipPath: 'inset(0 0 100% 0)' }}
            animate={reduce ? { opacity: 1 } : { opacity: 1, clipPath: 'inset(0 0 0% 0)' }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: reduce ? 0.01 : 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="nav__overlay-top container">
              <span className="mono muted">Menu</span>
              <button type="button" className="nav__toggle nav__close" onClick={close}>
                <X size={20} aria-hidden />
                <span className="visually-hidden">Close menu</span>
              </button>
            </div>
            <nav aria-label="Mobile" className="nav__overlay-links container">
              <ul role="list">
                {LINKS.map((l, i) => (
                  <m.li
                    key={l.id}
                    initial={reduce ? false : { opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: reduce ? 0 : 0.12 + i * 0.07, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <Link to={`/#${l.id}`} onClick={close} aria-current={isActive(l.id) ? 'location' : undefined}>
                      <span className="mono">0{i + 1}</span>
                      {l.label}
                    </Link>
                  </m.li>
                ))}
              </ul>
            </nav>
            <div className="nav__overlay-foot container">
              <a href={`mailto:${portfolio.email}`} className="nav__overlay-mail">
                {portfolio.email}
                <ArrowUpRight size={18} aria-hidden />
              </a>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </header>
  )
}
