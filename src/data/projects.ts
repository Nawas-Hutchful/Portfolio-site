import type { Project } from './types.ts'
import data from './projects.json'
import { withAssetBase } from './asset.ts'

/**
 * Selected work.
 *
 * The projects live in projects.json, in the order they appear on the site.
 * Write and edit them in the Case Study Builder (scripts/case-study-builder.html,
 * published as a claude.ai artifact), then bring an entry in with
 * `npm run case-study:import -- <file.json>`. The builder's “Copy JSON” output
 * is a valid file. The `Project` type in types.ts defines every field, and
 * src/test/data.test.ts checks the values the type can't check in JSON.
 *
 * PLACEHOLDER: the four projects shipped here are sample content that shows
 * how a case study is structured. Replace them with your own (3–5 work best).
 *
 * To use real images, put them in /public/work/<slug>/ and set `src` (plus
 * `srcSet` / `sources` for responsive or AVIF/WebP versions) on any visual.
 * Keep `width` / `height` matching the image so the layout stays stable.
 */
export const projects = withAssetBase(data as Project[])

export const getProject = (slug: string | undefined) => projects.find((p) => p.slug === slug)

export const getNextProject = (slug: string) => {
  const i = projects.findIndex((p) => p.slug === slug)
  return projects[(i + 1) % projects.length]
}

export const projectCategories = ['All', ...new Set(projects.map((p) => p.category))] as const
