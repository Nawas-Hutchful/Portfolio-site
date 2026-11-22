import { describe, expect, it } from 'vitest'
import { HALL, hallLayout, nearestStation } from '../components/gallery/galleryLayout'
import { galleryReturn } from '../components/gallery/transition'

describe('gallery hallway layout', () => {
  it('gives each project a station in walking order, inside the walk', () => {
    for (const count of [1, 3, 5]) {
      const { stations, frames } = hallLayout(count)
      expect(stations).toHaveLength(count)
      expect(frames).toHaveLength(count)
      stations.forEach((s, i) => {
        expect(s).toBeGreaterThanOrEqual(0)
        expect(s).toBeLessThanOrEqual(1)
        if (i) expect(s).toBeGreaterThan(stations[i - 1])
      })
    }
  })

  it('spaces frames evenly along the wall', () => {
    const { frames } = hallLayout(4)
    frames.slice(1).forEach((a, i) => expect(a - frames[i]).toBeCloseTo(HALL.spacing))
  })

  it('finds the project nearest to a scroll position', () => {
    const { stations } = hallLayout(4)
    expect(nearestStation(stations, 0)).toBe(0)
    expect(nearestStation(stations, 1)).toBe(3)
    expect(nearestStation(stations, stations[2] + 0.01)).toBe(2)
  })
})

describe('returning to the work section', () => {
  it('is claimed once, by a back navigation or a link to #work', () => {
    galleryReturn.setLastViewed('fieldnote')
    expect(galleryReturn.owns('/', '', 'POP')).toBe(true)
    expect(galleryReturn.owns('/', '', 'PUSH')).toBe(false)
    expect(galleryReturn.claim('#work', 'PUSH')).toBe('fieldnote')
    expect(galleryReturn.claim('#work', 'PUSH')).toBeNull()
    galleryReturn.release()
    expect(galleryReturn.owns('/', '#work', 'PUSH')).toBe(false)
  })

  it('is dropped when home is reached some other way', () => {
    galleryReturn.setLastViewed('ledgerline')
    expect(galleryReturn.claim('', 'PUSH')).toBeNull()
    expect(galleryReturn.owns('/', '', 'POP')).toBe(false)
  })
})
