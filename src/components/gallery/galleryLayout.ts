/**
 * Shape of the gallery hallway, shared by the 3D scene and the page around it.
 * No three.js here, so the section can size itself and find a project's scroll
 * position before the scene has loaded.
 *
 * The hallway is a curved corridor: an arc around the origin. Walking means
 * moving along the arc with increasing angle, which bends to the left; the
 * framed projects hang on the outer (right-hand) wall, like the reference photo.
 * A point at angle `a` and radius `r` is (r·sin a, y, r·cos a).
 */
export const HALL = {
  /** Radius of the corridor's centre line (m). A gentle curve, as in the photo. */
  radius: 26,
  /** Half the corridor width (m). */
  halfWidth: 1.7,
  height: 3.4,
  eye: 1.6,
  /** Centre height of every frame (m). */
  hang: 1.58,
  /** Angle between neighbouring frames (rad). About 4.9 m of wall. */
  spacing: 0.175,
  /** How far behind a frame the camera stands when that frame is "current" (rad). */
  station: 0.2,
  /** How far ahead the camera looks while walking (rad). */
  lookAhead: 0.22,
  /** Walking room before the first frame and after the last (rad). */
  lead: 0.05,
  tail: 0.09,
} as const

export const OUTER = HALL.radius + HALL.halfWidth
export const INNER = HALL.radius - HALL.halfWidth

/** Scroll distance per project, as a share of the viewport height. */
export const SCROLL_PER_FRAME = 0.85

export interface HallLayout {
  /** Angle of each frame on the outer wall. */
  frames: number[]
  /** Camera angle at scroll progress 0 and 1. */
  start: number
  end: number
  /** Scroll progress (0..1) at which each frame is the current one. */
  stations: number[]
}

export function hallLayout(count: number): HallLayout {
  const first = 0
  const frames = Array.from({ length: count }, (_, i) => first + i * HALL.spacing)
  const start = first - HALL.station - HALL.lead
  const end = (frames[count - 1] ?? first) - HALL.station + HALL.tail
  const span = end - start || 1
  const stations = frames.map((a) => (a - HALL.station - start) / span)
  return { frames, start, end, stations }
}

/** The project nearest to a scroll progress. */
export function nearestStation(stations: number[], progress: number) {
  let best = 0
  stations.forEach((s, i) => {
    if (Math.abs(s - progress) < Math.abs(stations[best] - progress)) best = i
  })
  return best
}
