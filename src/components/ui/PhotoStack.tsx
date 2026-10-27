import { useState } from 'react'
import './photo-stack.css'

export interface StackPhoto {
  src: string
  /** Larger original, offered to high-density screens. */
  srcFull?: string
  alt: string
  width: number
  height: number
}

interface PhotoStackProps {
  front: StackPhoto
  back: StackPhoto
  className?: string
}

const sizes = '(min-width: 1024px) 36vw, 90vw'
const srcSet = (p: StackPhoto) => (p.srcFull ? `${p.src} 900w, ${p.srcFull} 1500w` : undefined)

/**
 * Two photos stacked like cards.
 * - Hover (or keyboard focus) fans the card underneath out to the lower right.
 * - Clicking the card underneath flips it to the top; click the new one
 *   underneath to flip back.
 * - On touch screens, tapping the top card fans the pair out, so nothing
 *   depends on hover.
 */
export function PhotoStack({ front, back, className = '' }: PhotoStackProps) {
  const photos = [front, back]
  const [top, setTop] = useState(0)
  const [open, setOpen] = useState(false)

  return (
    <div
      className={`photo-stack ${open ? 'is-open' : ''} ${className}`}
      style={{ aspectRatio: `${front.width} / ${front.height}` }}
      onPointerLeave={(e) => e.pointerType === 'mouse' && setOpen(false)}
    >
      {photos.map((p, i) => {
        const isTop = i === top
        return (
          <button
            key={p.src}
            type="button"
            className={`photo-stack__card ${isTop ? 'is-top' : 'is-under'}`}
            aria-label={isTop ? `${p.alt}. Show both photos` : `Bring this photo to the front: ${p.alt}`}
            aria-expanded={isTop ? open : undefined}
            onClick={() => (isTop ? setOpen((o) => !o) : setTop(i))}
          >
            <img src={p.src} srcSet={srcSet(p)} sizes={sizes} alt="" width={p.width} height={p.height} loading="lazy" decoding="async" />
          </button>
        )
      })}
    </div>
  )
}
