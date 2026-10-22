import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import './button.css'

type Variant = 'primary' | 'secondary' | 'ghost'

interface ButtonLinkProps {
  to: string
  children: ReactNode
  variant?: Variant
  /** 'external' opens mailto: / http links with a plain <a>; others use the router. */
  external?: boolean
  icon?: 'right' | 'up-right' | 'none'
  className?: string
  download?: boolean
}

export function ButtonLink({ to, children, variant = 'primary', external, icon = 'right', className = '', download }: ButtonLinkProps) {
  const cls = `btn btn--${variant} ${className}`
  const iconEl =
    icon === 'none' ? null : icon === 'up-right' ? (
      <ArrowUpRight className="btn__icon arrow-nudge" size={18} aria-hidden />
    ) : (
      <ArrowRight className="btn__icon arrow-nudge--right" size={18} aria-hidden />
    )

  const isNewTab = external && /^https?:/.test(to)
  if (external || to.startsWith('#')) {
    return (
      <a
        href={to}
        className={cls}
        download={download || undefined}
        target={isNewTab ? '_blank' : undefined}
        rel={isNewTab ? 'noreferrer' : undefined}
      >
        <span>{children}</span>
        {iconEl}
      </a>
    )
  }
  return (
    <Link to={to} className={cls}>
      <span>{children}</span>
      {iconEl}
    </Link>
  )
}
