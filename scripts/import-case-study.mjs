/**
 * Adds or updates case studies in src/data/projects.json.
 *
 *   npm run case-study:import -- fieldnote.json [more.json ...]
 *   npm run case-study:import -- --remove fieldnote
 *
 * Each file holds one project: the Case Study Builder's "Copy JSON" output,
 * or a saved builder entry ({ project, order }). A project replaces the one
 * with the same slug in place; a new slug goes in at its `order` (1-based),
 * or at the end. Run `npm test` afterwards to check the result.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const target = fileURLToPath(new URL('../src/data/projects.json', import.meta.url))
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/
const args = process.argv.slice(2)

const fail = (message) => {
  console.error(message)
  process.exit(1)
}

if (!args.length || (args[0] === '--remove' && args.length < 2)) {
  fail('Usage: npm run case-study:import -- <file.json> [...]\n       npm run case-study:import -- --remove <slug> [...]')
}

const projects = JSON.parse(readFileSync(target, 'utf8'))

if (args[0] === '--remove') {
  for (const slug of args.slice(1)) {
    const i = projects.findIndex((p) => p.slug === slug)
    if (i < 0) fail(`No project with the slug "${slug}".`)
    projects.splice(i, 1)
    console.log(`Removed ${slug}`)
  }
} else {
  for (const file of args) {
    const raw = JSON.parse(readFileSync(file, 'utf8'))
    const project = raw.project ?? raw
    const order = raw.project ? raw.order : undefined
    if (!SLUG.test(project.slug ?? '') || !project.title || !project.caseStudy) {
      fail(`${file} isn't a case study: it needs a slug, a title and a caseStudy.`)
    }
    const i = projects.findIndex((p) => p.slug === project.slug)
    if (i >= 0) {
      projects[i] = project
      console.log(`Updated ${project.slug}`)
    } else {
      const at = Number.isInteger(order) ? Math.min(Math.max(order - 1, 0), projects.length) : projects.length
      projects.splice(at, 0, project)
      console.log(`Added ${project.slug}`)
    }
  }
}

writeFileSync(target, `${JSON.stringify(projects, null, 2)}\n`)
