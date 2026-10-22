import { useEffect, useRef } from 'react'
import { AnimatePresence, m } from 'motion/react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import type { Figure, Tone } from '../../data/types'
import { Media } from '../ui/Media'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import './lightbox.css'

interface LightboxProps {
  figures: Figure[]
  /** Index of the open image, or null when closed. */
  index: number | null
  tone: Tone
  onIndexChange: (index: number) => void
  onClose: () => void
}

/**
 * Accessible image viewer built on the native <dialog>: the browser handles
 * the modal focus scope and inert background. We add arrow-key navigation,
 * scroll locking and focus return to the thumbnail that opened it.
 */
export function Lightbox({ figures, index, tone, onIndexChange, onClose }: LightboxProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const opener = useRef<HTMLElement | null>(null)
  const reduce = useReducedMotion()
  const open = index !== null
  const total = figures.length

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) {
      opener.current = document.activeElement as HTMLElement
      if (typeof dialog.showModal === 'function') dialog.showModal()
      else dialog.setAttribute('open', '')
      document.body.classList.add('is-locked')
    } else if (!open && dialog.open) {
      if (typeof dialog.close === 'function') dialog.close()
      else dialog.removeAttribute('open')
    }
    if (!open) {
      document.body.classList.remove('is-locked')
      opener.current?.focus()
      opener.current = null
    }
  }, [open])

  useEffect(() => () => document.body.classList.remove('is-locked'), [])

  if (total === 0) return null
  const current = index ?? 0
  const figure = figures[current]
  const go = (delta: number) => onIndexChange((current + delta + total) % total)

  return (
    <dialog
      ref={ref}
      className="lightbox theme-dark"
      aria-label={`Image ${current + 1} of ${total}`}
      onCancel={(e) => {
        // Escape key
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => {
        // Click on the backdrop area (the dialog itself, not its content)
        if (e.target === e.currentTarget) onClose()
      }}
      onKeyDown={(e) => {
        if (total < 2) return
        if (e.key === 'ArrowRight') {
          e.preventDefault()
          go(1)
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault()
          go(-1)
        }
      }}
    >
      {open && (
        <div className="lightbox__inner">
          <div className="lightbox__bar">
            <p className="mono muted" aria-live="polite">
              {String(current + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </p>
            <button type="button" className="lightbox__btn" onClick={onClose} autoFocus>
              <X size={20} aria-hidden />
              <span className="visually-hidden">Close image viewer</span>
            </button>
          </div>

          <div className="lightbox__stage">
            <AnimatePresence mode="wait" initial={false}>
              <m.figure
                key={current}
                className="lightbox__figure"
                // Fit the image inside the stage at its own aspect ratio
                style={{ width: `min(100%, calc((100dvh - 220px) * ${figure.width / figure.height}))` }}
                initial={reduce ? { opacity: 0 } : { opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, x: -24 }}
                transition={{ duration: reduce ? 0.01 : 0.28, ease: [0.22, 1, 0.36, 1] }}
              >
                <Media visual={figure} tone={tone} sizes="90vw" className="lightbox__media" />
                {figure.caption && <figcaption className="lightbox__caption">{figure.caption}</figcaption>}
              </m.figure>
            </AnimatePresence>
          </div>

          {total > 1 && (
            <div className="lightbox__nav">
              <button type="button" className="lightbox__btn" onClick={() => go(-1)}>
                <ChevronLeft size={22} aria-hidden />
                <span className="visually-hidden">Previous image</span>
              </button>
              <button type="button" className="lightbox__btn" onClick={() => go(1)}>
                <ChevronRight size={22} aria-hidden />
                <span className="visually-hidden">Next image</span>
              </button>
            </div>
          )}
        </div>
      )}
    </dialog>
  )
}
