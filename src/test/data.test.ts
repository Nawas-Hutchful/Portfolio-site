import { describe, expect, it } from 'vitest'
import { projects, getNextProject } from '../data/projects'
import { portfolio } from '../data/portfolio'

describe('project data', () => {
  it('has 3–5 projects with unique, URL-safe slugs', () => {
    expect(projects.length).toBeGreaterThanOrEqual(3)
    expect(projects.length).toBeLessThanOrEqual(5)
    const slugs = projects.map((p) => p.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
    slugs.forEach((s) => expect(s).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/))
  })

  it('gives every image a size and alt text', () => {
    for (const p of projects) {
      const cs = p.caseStudy
      const visuals = [p.cover, ...cs.flows.figures, ...cs.exploration.figures, ...cs.finalDesign.figures]
      for (const v of visuals) {
        expect(v.width).toBeGreaterThan(0)
        expect(v.height).toBeGreaterThan(0)
        expect(v.alt.trim()).not.toBe('')
      }
    }
  })

  it('uses known values where projects.json cannot be type-checked', () => {
    const arts = ['mobile', 'web', 'system', 'flow', 'wireframe', 'research', 'map']
    for (const p of projects) {
      const cs = p.caseStudy
      expect(['Mobile', 'Web']).toContain(p.category)
      expect(['lime', 'sand', 'slate', 'clay']).toContain(p.tone)
      const comparison = cs.exploration.comparison ? [cs.exploration.comparison.before, cs.exploration.comparison.after] : []
      for (const v of [p.cover, ...cs.flows.figures, ...cs.exploration.figures, ...cs.finalDesign.figures, ...comparison]) {
        expect(arts).toContain(v.art)
      }
      for (const text of [p.title, p.summary, cs.overview, cs.problem.statement, cs.problem.detail]) {
        expect(text.trim()).not.toBe('')
      }
    }
  })

  it('only shows outcomes that name their source', () => {
    for (const p of projects) {
      const outcomes = [...(p.outcome ? [p.outcome] : []), ...(p.caseStudy.validation?.outcomes ?? [])]
      outcomes.forEach((o) => expect(o.source.trim()).not.toBe(''))
    }
  })

  it('cycles next-project navigation', () => {
    const last = projects[projects.length - 1]
    expect(getNextProject(last.slug).slug).toBe(projects[0].slug)
  })

  it('does not claim availability by default', () => {
    expect(portfolio.availability.open).toBe(false)
  })
})
