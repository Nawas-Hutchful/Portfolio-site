# Portfolio site

A cinematic, editorial portfolio for a product designer, built with React, TypeScript and Vite.
Scroll-linked motion uses GSAP + ScrollTrigger; small UI transitions use Motion.

## Run it

Requires Node.js 20.19+ (tested with Node 24).

```bash
npm install
npm run dev        # http://localhost:5173
```

| Command             | What it does                                   |
| ------------------- | ---------------------------------------------- |
| `npm run dev`       | Dev server with hot reload                     |
| `npm run build`     | Type-check, then production build into `dist/` |
| `npm run preview`   | Serve the production build locally             |
| `npm run typecheck` | TypeScript only                                |
| `npm run lint`      | ESLint                                         |
| `npm test`          | Vitest (data integrity + page behaviour)       |

## Make it yours

All personal content lives in two files. Anything marked `PLACEHOLDER` needs replacing.

- **`src/data/portfolio.ts`**: name, monogram, title, email, social links, CV, availability,
  hero and philosophy copy, process stages, biography, principles, capabilities, tools,
  experience and education. Links with an empty `href`, an empty `cvUrl` and empty
  experience/education lists are hidden in production, so nothing broken or invented ships.
- **`src/data/projects.json`**: the selected projects and their case studies, in the order
  they appear on the site. The four included projects are **sample content**. Replace them
  with real work (3–5 is ideal). The `Project` type in `src/data/types.ts` defines every
  field. Write case studies in the Case Study Builder (below) rather than by hand.

### Writing a case study

The Case Study Builder is a form with one panel per section of the project page and a live
preview beside it. Its source is `scripts/case-study-builder.html`, published as a private
claude.ai artifact: https://claude.ai/artifact/8soTz7FRWWF5tGn21zU3z7

1. Open the builder, pick a case study or press **New case study**, and fill in each section.
   The panel at the top lists required fields that are still empty.
2. Press **Save** (or Ctrl/Cmd+S). Tick **Ready for the site** once every required field
   is filled.
3. Bring it into the site. Either ask Claude to sync the case studies marked ready, or press
   **Copy JSON**, save it to a file and run:

   ```bash
   npm run case-study:import -- path/to/my-project.json
   ```

   This adds the project, or replaces the one with the same slug. To take one off the site,
   run `npm run case-study:import -- --remove <slug>`.

   Images can be uploaded straight into the builder (**Upload image** on the cover and every
   figure). They're stored with the builder, so a sync by Claude downloads each one into
   `public/work/<slug>/` (as `cover.png`, `final-1.jpg` and so on) and points the project at
   it. If you use **Copy JSON** instead, the import stops and lists any uploaded images it
   can't find there yet.
4. Run `npm test`, then open a pull request.

Also update:

- `index.html`: `<title>`, description and Open Graph text.
- `public/favicon.svg`: monogram letters.
- `public/og-image.png`: regenerate from `scripts/og-image.html` (instructions inside the file).

### Images

Every visual has `width`/`height` (to reserve space) and an `art` fallback. With no `src`,
a generated SVG composition is shown. To use real images, put them in `public/work/<slug>/`
and set `src` (plus optional `srcSet` and `sources` for AVIF/WebP). If an image fails to load,
the fallback artwork is shown instead.

### Honesty rules built into the data

- `availability.open` defaults to `false`. Set it to `true` only when it is accurate.
- `outcome` / `validation.outcomes` require a `source`. Add only verified results.
- `quote` is for real, attributable quotes you have permission to publish.
- `isPlaceholder: true` shows a "Placeholder case study" note. Remove it for real projects.

## Pull requests into main merge automatically

`.github/workflows/auto-merge.yml` runs on every pull request into `main` from a
branch in this repo:

1. It runs `npm run typecheck`, `npm run lint`, `npm test` and `npm run build`.
2. If all pass and GitHub reports no conflicts, it merges the PR (merge commit).
3. If there are conflicts, it comments on the PR and leaves it open. Failing
   checks also leave it open. Either way, the next push to the branch tries again.

Draft PRs and PRs from forks are skipped. To stop auto-merging, delete or
disable the workflow in the repository's **Actions** tab.

## Deploying

This is a single-page app with client-side routes (`/work/<slug>`), so the host must serve
`index.html` for unknown paths. `public/_redirects` (Netlify, Cloudflare Pages) and
`vercel.json` (Vercel) are included.

When the production domain is known, create `.env.production` with:

```
VITE_SITE_URL=https://your-domain.example
```

The build then adds canonical / `og:url` tags and emits `sitemap.xml`. `robots.txt` is always
emitted. Without `VITE_SITE_URL`, no canonical URL or sitemap is generated.

## Structure

```
src/
  app/            App shell, routes, lazy Motion features
  components/
    layout/       Navigation, footer, scroll manager
    motion/       Reusable GSAP primitives (Reveal, LineReveal, ImageReveal, Parallax,
                  ScrollProgress, SectionCurtain) + shared timings
    projects/     Project card
    case-study/   Section shell, headings, metadata, galleries, lightbox, comparison, quote
    ui/           Buttons, media with fallback, generated artwork
  sections/       Homepage sections (Hero, Philosophy, SelectedWork, Process, About, Contact)
  pages/          HomePage, CaseStudyPage, NotFoundPage
  data/           Content + types
  hooks/          Reduced motion, media queries, active section, focus trap
  styles/         Tokens, global styles, animation helpers
```

## Motion & accessibility notes

- Content is visible without JavaScript animation: hidden start states are applied only
  inside `prefers-reduced-motion: no-preference` media queries, and reveals play once.
- With reduced motion, reveals, parallax, tilt, scrubbed effects and smooth scrolling are off.
  The process timeline still marks the active stage, because that is information, not decoration.
- The navigation adapts its contrast to the section beneath it and marks the current section.
  The mobile menu traps focus, closes with Escape and returns focus to the toggle.
- Galleries open in a native `<dialog>` lightbox with arrow-key navigation, Escape to close
  and focus return.
