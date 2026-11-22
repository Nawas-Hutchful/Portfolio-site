/**
 * Hand-off between the gallery hallway and a case study.
 *
 * Opening: the gallery pushes the camera into a frame, then hands the artwork
 * (as an image, at its exact place on screen) to the overlay, which carries it
 * into the case study's cover slot while the page builds around it.
 *
 * Returning: the case study hands its cover to the overlay, the gallery puts
 * the camera back inside that frame, and `land()` carries the image onto the
 * frame before the camera pulls back out to the hallway.
 */

export interface Rect {
  x: number
  y: number
  width: number
  height: number
}

export type TransitionPhase = 'idle' | 'opening' | 'returning'

export interface TransitionState {
  phase: TransitionPhase
  slug: string | null
  src: string | null
  rect: Rect | null
  /** Where a returning image should land (set by the gallery). */
  landing: Rect | null
  /** Bumps on every change so the overlay can restart its animation. */
  id: number
}

const IDLE: TransitionState = { phase: 'idle', slug: null, src: null, rect: null, landing: null, id: 0 }

let state = IDLE
const listeners = new Set<() => void>()
const covers = new Map<string, string>()
let landed: (() => void) | null = null

const emit = (next: Partial<TransitionState>) => {
  state = { ...state, ...next, id: state.id + 1 }
  listeners.forEach((l) => l())
}

export const toRect = (r: DOMRect | Rect): Rect => ({ x: r.x, y: r.y, width: r.width, height: r.height })

export const galleryTransition = {
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },
  get: () => state,

  /** The gallery keeps a picture of each artwork for the overlay to carry. */
  rememberCover(slug: string, src: string) {
    covers.set(slug, src)
  },
  hasCover: (slug: string) => covers.has(slug),

  open(slug: string, rect: Rect) {
    const src = covers.get(slug)
    if (!src) return
    emit({ phase: 'opening', slug, src, rect, landing: null })
  },

  /** Called from a case study's "back to work" links. Returns false when there's nothing to carry. */
  returnFrom(slug: string, rect: Rect) {
    const src = covers.get(slug)
    if (!src) return false
    emit({ phase: 'returning', slug, src, rect, landing: null })
    return true
  },

  isReturning: (slug: string) => state.phase === 'returning' && state.slug === slug,

  /** The gallery says where the returning image goes; resolves once it's there. */
  land(rect: Rect) {
    if (state.phase !== 'returning') return Promise.resolve()
    return new Promise<void>((resolve) => {
      landed = resolve
      emit({ landing: rect })
    })
  },

  /** The overlay finished (or gave up). */
  finish() {
    const done = landed
    landed = null
    if (state.phase !== 'idle') emit({ ...IDLE })
    done?.()
  },
}

/**
 * Which project the visitor last viewed, so coming back to the work section
 * puts them in front of that frame. Claimed by the work section when the home
 * page is reached by "back" or a link to #work; ScrollManager leaves the
 * scroll position alone while a claim is being restored.
 */
let lastViewed: string | null = null
let restoring: string | null = null

export const galleryReturn = {
  setLastViewed(slug: string) {
    lastViewed = slug
  },
  /** True when the work section will restore the scroll position itself. */
  owns(pathname: string, hash: string, navigationType: string) {
    if (restoring) return true
    return pathname === '/' && lastViewed !== null && (hash === '#work' || navigationType === 'POP')
  },
  claim(hash: string, navigationType: string) {
    const slug = lastViewed
    lastViewed = null
    if (slug && (hash === '#work' || navigationType === 'POP')) {
      restoring = slug
      return slug
    }
    return null
  },
  release() {
    restoring = null
  },
}
