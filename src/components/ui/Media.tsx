import { useState } from 'react'
import type { Tone, Visual } from '../../data/types'
import { Art } from './Art'
import './media.css'

interface MediaProps {
  visual: Visual
  tone?: Tone
  /** Above-the-fold media loads eagerly with high priority; everything else is lazy. */
  priority?: boolean
  sizes?: string
  className?: string
}

/**
 * Image with a reserved aspect ratio (no layout shift), lazy loading,
 * optional AVIF/WebP sources, and a graceful fallback to generated
 * artwork when there is no `src` or the file fails to load.
 */
export function Media({ visual, tone, priority = false, sizes = '100vw', className = '' }: MediaProps) {
  const [failed, setFailed] = useState(false)
  const showImage = Boolean(visual.src) && !failed

  return (
    <div className={`media ${className}`} style={{ aspectRatio: `${visual.width} / ${visual.height}` }}>
      {showImage ? (
        <picture>
          {visual.sources?.map((s) => <source key={s.type} type={s.type} srcSet={s.srcSet} sizes={sizes} />)}
          <img
            src={visual.src}
            srcSet={visual.srcSet}
            sizes={visual.srcSet ? sizes : undefined}
            alt={visual.alt}
            width={visual.width}
            height={visual.height}
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : 'auto'}
            decoding="async"
            onError={() => setFailed(true)}
          />
        </picture>
      ) : (
        <Art variant={visual.art} tone={tone} label={visual.alt} />
      )}
    </div>
  )
}
