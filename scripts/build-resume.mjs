#!/usr/bin/env node
/**
 * Builds the downloadable CV from resume/resume.json.
 *
 *   npm run resume:build            → public/cv/Nawas-Hutchful-CV.pdf (+ resume/preview.html)
 *   npm run resume:build -- --html  → only writes resume/preview.html (open it in a browser)
 *
 * The PDF is printed with a locally installed Chrome or Edge in headless mode.
 * Set CHROME_PATH if yours lives somewhere unusual.
 *
 * Sections with no content (empty strings or empty lists) are left out, so you
 * can add experience, education, certifications or languages later just by
 * filling them in. See resume/README.md for the field shapes.
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const data = JSON.parse(readFileSync(join(root, 'resume/resume.json'), 'utf8'))
const htmlOnly = process.argv.includes('--html')

const outPdf = join(root, 'public/cv/Nawas-Hutchful-CV.pdf')
const outHtml = join(root, 'resume/preview.html')

// ---------------------------------------------------------------- helpers
const esc = (v) =>
  String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
const has = (v) => (Array.isArray(v) ? v.length > 0 : typeof v === 'string' ? v.trim() !== '' : v != null)
const list = (items, fn) => (items ?? []).filter(Boolean).map(fn).join('')
const font = (pkg, file) => pathToFileURL(join(root, 'node_modules/@fontsource-variable', pkg, 'files', file)).href
const bareUrl = (u) => u.replace(/^https?:\/\//, '').replace(/\/$/, '')

const section = (title, body) => `<section class="block"><h2>${esc(title)}</h2>${body}</section>`

// ---------------------------------------------------------------- sections
const c = data.contact ?? {}
const contactItems = [
  has(c.email) && `<a href="mailto:${esc(c.email)}">${esc(c.email)}</a>`,
  has(c.phone) && esc(c.phone),
  has(c.location) && esc(c.location),
  has(c.website) && `<a href="${esc(c.website)}">${esc(bareUrl(c.website))}</a>`,
  has(c.linkedin) && `<a href="${esc(c.linkedin)}">${esc(bareUrl(c.linkedin))}</a>`,
].filter(Boolean)

const entry = ({ heading, sub, meta, note, tagline, bullets }) => `
  <article class="entry">
    <header class="entry__head">
      <h3>${heading}${has(sub) ? `<span class="entry__sub"> — ${sub}</span>` : ''}</h3>
      ${has(meta) ? `<span class="entry__meta">${meta}</span>` : ''}
    </header>
    ${has(tagline) ? `<p class="entry__tagline">${esc(tagline)}</p>` : ''}
    ${has(note) ? `<p class="entry__note">${esc(note)}</p>` : ''}
    ${has(bullets) ? `<ul class="entry__bullets">${list(bullets, (b) => `<li>${esc(b)}</li>`)}</ul>` : ''}
  </article>`

const experience = has(data.experience)
  ? section(
      'Experience',
      list(data.experience, (e) =>
        entry({
          heading: esc(e.role),
          sub: esc([e.company, e.location].filter(has).join(', ')),
          meta: esc([e.start, e.end].filter(has).join(' – ')),
          tagline: e.summary,
          bullets: e.bullets,
        }),
      ),
    )
  : ''

const projects = has(data.projects)
  ? section(
      'Selected work',
      list(data.projects, (p) =>
        entry({
          heading: esc(p.name),
          sub: esc(p.role),
          meta: esc(p.meta),
          tagline: p.tagline,
          note: has(p.team) ? `Team: ${p.team}` : '',
          bullets: p.bullets,
        }),
      ),
    )
  : ''

const education = has(data.education)
  ? section(
      'Education',
      list(
        data.education,
        (e) => `<div class="mini"><p class="mini__title">${esc(e.qualification)}</p><p class="mini__sub">${esc(
          [e.school, e.year].filter(has).join(' · '),
        )}</p>${has(e.detail) ? `<p class="mini__sub">${esc(e.detail)}</p>` : ''}</div>`,
      ),
    )
  : ''

const certifications = has(data.certifications)
  ? section(
      'Certifications',
      list(
        data.certifications,
        (e) => `<div class="mini"><p class="mini__title">${esc(e.name)}</p><p class="mini__sub">${esc(
          [e.issuer, e.year].filter(has).join(' · '),
        )}</p></div>`,
      ),
    )
  : ''

const skills = has(data.skills)
  ? section(
      'Skills',
      list(
        data.skills,
        (g) => `<div class="skill"><p class="skill__title">${esc(g.title)}</p><p class="skill__items">${esc(g.items.join(' · '))}</p></div>`,
      ),
    )
  : ''

const tools = has(data.tools)
  ? section('Tools', `<ul class="chips">${list(data.tools, (t) => `<li>${esc(t)}</li>`)}</ul>`)
  : ''

const processBlock = has(data.process)
  ? section('How I work', `<ol class="process">${list(data.process, (s, i) => `<li><span>${String(i + 1).padStart(2, '0')}</span>${esc(s)}</li>`)}</ol>`)
  : ''

const principles = has(data.principles)
  ? section(
      'Principles',
      list(data.principles, (p) => `<div class="mini"><p class="mini__title">${esc(p.title)}</p><p class="mini__sub">${esc(p.detail)}</p></div>`),
    )
  : ''

const languages = has(data.languages)
  ? section('Languages', `<p class="skill__items">${esc(data.languages.join(' · '))}</p>`)
  : ''

const highlights = has(data.highlights)
  ? `<ul class="highlights">${list(data.highlights, (h) => `<li>${esc(h)}</li>`)}</ul>`
  : ''

// ---------------------------------------------------------------- document
const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${esc(data.name)} — CV</title>
<style>
  @font-face { font-family: 'Space Grotesk'; src: url('${font('space-grotesk', 'space-grotesk-latin-wght-normal.woff2')}') format('woff2'); font-weight: 300 700; }
  @font-face { font-family: 'Inter'; src: url('${font('inter', 'inter-latin-wght-normal.woff2')}') format('woff2'); font-weight: 100 900; }
  @font-face { font-family: 'JetBrains Mono'; src: url('${font('jetbrains-mono', 'jetbrains-mono-latin-wght-normal.woff2')}') format('woff2'); font-weight: 100 800; }

  :root {
    --ink: #151719; --text: #242723; --muted: #5d6058; --rule: #dcd6ca;
    --paper: #f4f0e8; --lime: #b6e878; --lime-text: #44701a;
  }
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  body { font-family: 'Inter', system-ui, sans-serif; font-size: 8.6pt; line-height: 1.42; color: var(--text); background: #fff; }
  a { color: inherit; text-decoration: none; }
  ul, ol { list-style: none; }

  .page { width: 210mm; min-height: 296mm; display: grid; grid-template-rows: auto 1fr; }

  /* Header */
  .top { background: var(--ink); color: #f4f0e8; padding: 11mm 14mm 8mm; position: relative; overflow: hidden; }
  .top::after { content: ''; position: absolute; right: -28mm; top: -34mm; width: 90mm; height: 90mm; border-radius: 50%;
                border: 1.2mm solid rgb(182 232 120 / 0.16); }
  .top__name { font-family: 'Space Grotesk', sans-serif; font-size: 30pt; font-weight: 600; letter-spacing: -0.035em; line-height: 1; }
  .top__title { margin-top: 2.5mm; font-family: 'JetBrains Mono', monospace; font-size: 9pt; letter-spacing: 0.06em; text-transform: uppercase; color: var(--lime); }
  .top__summary { margin-top: 4mm; max-width: 160mm; font-size: 9.2pt; line-height: 1.5; color: #d9d6ce; }
  .top__contact { margin-top: 4mm; display: flex; flex-wrap: wrap; gap: 1.5mm 6mm; font-family: 'JetBrains Mono', monospace; font-size: 8pt; color: #f4f0e8; }
  .top__contact li { display: flex; align-items: center; gap: 2mm; }
  .top__contact li::before { content: ''; width: 1.6mm; height: 1.6mm; border-radius: 50%; background: var(--lime); }

  /* Body */
  .body { display: grid; grid-template-columns: 1fr 64mm; }
  .main { padding: 6.5mm 7mm 5mm 14mm; }
  .aside { padding: 6.5mm 11mm 5mm 7mm; background: var(--paper); }

  .highlights { display: grid; grid-template-columns: 1fr 1fr; gap: 2mm 5mm; padding-bottom: 4mm; border-bottom: 0.3mm solid var(--rule); }
  .highlights li { position: relative; padding-left: 4mm; font-weight: 500; color: var(--ink); line-height: 1.35; }
  .highlights li::before { content: ''; position: absolute; left: 0; top: 1.25mm; width: 2mm; height: 2mm; background: var(--lime); border-radius: 0.4mm; }

  .block { margin-top: 4mm; }
  .block h2 { font-family: 'JetBrains Mono', monospace; font-size: 7.6pt; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase;
              color: var(--lime-text); margin-bottom: 2.5mm; display: flex; align-items: center; gap: 2.5mm; }
  .block h2::after { content: ''; flex: 1; height: 0.3mm; background: var(--rule); }

  .entry { padding: 0 0 2.8mm; break-inside: avoid; }
  .entry + .entry { padding-top: 2.6mm; border-top: 0.25mm dashed var(--rule); }
  .entry__head { display: flex; justify-content: space-between; align-items: baseline; gap: 4mm; }
  .entry__head h3 { font-family: 'Space Grotesk', sans-serif; font-size: 11.5pt; font-weight: 600; letter-spacing: -0.015em; color: var(--ink); }
  .entry__sub { font-family: 'Inter', sans-serif; font-size: 9pt; font-weight: 500; color: var(--muted); letter-spacing: 0; }
  .entry__meta { flex: none; font-family: 'JetBrains Mono', monospace; font-size: 7.6pt; color: var(--muted); }
  .entry__tagline { margin-top: 0.8mm; font-style: italic; color: var(--text); }
  .entry__note { margin-top: 0.6mm; font-family: 'JetBrains Mono', monospace; font-size: 7.2pt; color: var(--muted); }
  .entry__bullets { margin-top: 1.4mm; display: grid; gap: 0.8mm; }
  .entry__bullets li { position: relative; padding-left: 3.6mm; }
  .entry__bullets li::before { content: ''; position: absolute; left: 0.4mm; top: 1.9mm; width: 1.4mm; height: 0.35mm; background: var(--ink); }

  .aside .block:first-child { margin-top: 0; }
  .skill + .skill { margin-top: 2.2mm; }
  .skill__title, .mini__title { font-weight: 600; color: var(--ink); }
  .skill__items, .mini__sub { color: var(--muted); }
  .mini + .mini { margin-top: 2mm; }

  .chips { display: flex; flex-wrap: wrap; gap: 1.4mm; }
  .chips li { padding: 0.7mm 2.2mm; border: 0.25mm solid #c9c2b3; border-radius: 10mm; background: #fff; font-size: 7.8pt; color: var(--ink); }

  .process { display: grid; gap: 1.3mm; }
  .process li { display: flex; gap: 2.5mm; color: var(--ink); font-weight: 500; }
  .process span { font-family: 'JetBrains Mono', monospace; font-size: 7.4pt; color: var(--lime-text); padding-top: 0.25mm; }

  @media screen {
    body { background: #d9d4ca; padding: 10mm 0; }
    .page { margin: 0 auto; box-shadow: 0 2mm 8mm rgb(0 0 0 / 0.18); }
  }
</style>
</head>
<body>
<div class="page">
  <header class="top">
    <h1 class="top__name">${esc(data.name)}</h1>
    <p class="top__title">${esc(data.title)}</p>
    ${has(data.summary) ? `<p class="top__summary">${esc(data.summary)}</p>` : ''}
    ${contactItems.length ? `<ul class="top__contact">${contactItems.map((i) => `<li>${i}</li>`).join('')}</ul>` : ''}
  </header>
  <div class="body">
    <main class="main">
      ${highlights}
      ${experience}
      ${projects}
    </main>
    <aside class="aside">
      ${skills}
      ${tools}
      ${processBlock}
      ${principles}
      ${education}
      ${certifications}
      ${languages}
    </aside>
  </div>
</div>
</body>
</html>
`

writeFileSync(outHtml, html)
console.log(`Wrote ${outHtml.replace(root + '\\', '').replace(root + '/', '')}`)
if (htmlOnly) process.exit(0)

// ---------------------------------------------------------------- PDF
const candidates = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
].filter(Boolean)
const browser = candidates.find((p) => existsSync(p))
if (!browser) {
  console.error('No Chrome or Edge found. Set CHROME_PATH, or open resume/preview.html and print it to PDF.')
  process.exit(1)
}

mkdirSync(dirname(outPdf), { recursive: true })
const res = spawnSync(
  browser,
  [
    '--headless=new',
    '--disable-gpu',
    '--no-pdf-header-footer',
    '--allow-file-access-from-files',
    `--print-to-pdf=${outPdf}`,
    pathToFileURL(outHtml).href,
  ],
  { stdio: 'pipe', encoding: 'utf8' },
)
if (res.status !== 0 || !existsSync(outPdf)) {
  console.error(res.stderr || 'PDF printing failed.')
  process.exit(1)
}
console.log(`Wrote public/cv/${outPdf.split(/[\\/]/).pop()}`)
