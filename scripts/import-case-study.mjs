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
 *
 * Images uploaded in the builder are referenced as /_blob/<id>. Before importing,
 * save each one as public/work/<slug>/<id>.<ext> (Claude does this when it syncs
 * the builder). The import renames it to say where it's used (cover.png,
 * final-1.png, ...) and points the project at that file.
 */
import { existsSync, readdirSync, renameSync, readFileSync, writeFileSync } from 'node:fs'
import { extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const target = fileURLToPath(new URL('../src/data/projects.json', import.meta.url))
const publicDir = fileURLToPath(new URL('../public', import.meta.url))
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/
const UPLOAD = /^\/_blob\/([0-9a-f]{32})$/

/** Every image in a project, with a file name that says where it's used. */
function visuals(project) {
  const cs = project.caseStudy
  const list = [[project.cover, 'cover']]
  const many = (figs, name) => (figs ?? []).forEach((f, i) => list.push([f, `${name}-${i + 1}`]))
  many(cs.flows?.figures, 'flows')
  if (cs.exploration?.comparison) {
    list.push([cs.exploration.comparison.before, 'before'], [cs.exploration.comparison.after, 'after'])
  }
  many(cs.exploration?.figures, 'exploration')
  many(cs.finalDesign?.figures, 'final')
  return list.filter(([v]) => v)
}

/** Points uploaded images at their files in public/work/<slug>/. Returns the ones not found. */
function placeUploads(project) {
  const dir = join(publicDir, 'work', project.slug)
  const files = existsSync(dir) ? readdirSync(dir) : []
  const found = []
  const missing = []
  for (const [visual, name] of visuals(project)) {
    const id = UPLOAD.exec(visual.src ?? '')?.[1]
    if (!id) continue
    const file = files.find((f) => f.startsWith(`${id}.`))
    if (file) found.push([visual, name, file])
    else missing.push(`${name} (${id})`)
  }
  // Rename nothing unless every image is there, so a failed run can simply be repeated.
  if (missing.length) return missing
  const placed = new Map() // the same upload can be used in more than one place
  for (const [visual, name, file] of found) {
    if (!placed.has(file)) {
      const finalName = `${name}${extname(file).toLowerCase()}`
      renameSync(join(dir, file), join(dir, finalName))
      placed.set(file, finalName)
    }
    visual.src = `/work/${project.slug}/${placed.get(file)}`
  }
  return missing
}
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
    const missing = placeUploads(project)
    if (missing.length) {
      fail(
        `${project.slug} uses images uploaded in the builder that aren't in public/work/${project.slug}/ yet:\n` +
          missing.map((m) => `  - ${m}`).join('\n') +
          `\nAsk Claude to sync the case studies (it downloads them), or save each one there as <id>.png / .jpg and run this again.`,
      )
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
