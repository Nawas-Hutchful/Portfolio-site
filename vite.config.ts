import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { projects } from './src/data/projects.ts'

/**
 * Emits robots.txt and (when the production domain is known) sitemap.xml,
 * and injects canonical / og:url tags into index.html.
 *
 * Set VITE_SITE_URL in `.env.production` (e.g. https://yourname.design) once
 * the real domain exists. Without it, no canonical URL or sitemap is produced,
 * because inventing a domain would publish wrong URLs.
 */
function seo(siteUrl: string | undefined): Plugin {
  const base = siteUrl?.replace(/\/+$/, '')
  const routes = ['/', ...projects.map((p) => `/work/${p.slug}`)]

  return {
    name: 'portfolio-seo',
    transformIndexHtml(html) {
      if (!base) return html
      return html
        .replace('<!-- seo:canonical -->', `<link rel="canonical" href="${base}/" />\n    <meta property="og:url" content="${base}/" />`)
        .replace(/content="[^"]*\/og-image\.png"/, `content="${base}/og-image.png"`)
    },
    generateBundle() {
      const robots = ['User-agent: *', 'Allow: /', base ? `Sitemap: ${base}/sitemap.xml` : ''].filter(Boolean).join('\n')
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `${robots}\n` })

      if (!base) return
      const urls = routes.map((r) => `  <url><loc>${base}${r}</loc></url>`).join('\n')
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
      })
    },
  }
}

/**
 * Preloads the Latin cuts of the two fonts the first screen is set in. Without
 * this the browser only finds them after the JavaScript has run and the page has
 * rendered, so the headline waited on them. Other subsets load only when needed.
 */
function preloadFonts(base: string): Plugin {
  const FIRST_SCREEN = /^assets\/(space-grotesk|inter)-latin-wght-normal-[\w-]+\.woff2$/
  return {
    name: 'portfolio-preload-fonts',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(_html, ctx) {
        return Object.keys(ctx.bundle ?? {})
          .filter((file) => FIRST_SCREEN.test(file))
          .map((file) => ({
            tag: 'link',
            attrs: { rel: 'preload', href: `${base}${file}`, as: 'font', type: 'font/woff2', crossorigin: '' },
            injectTo: 'head' as const,
          }))
      },
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  // Where the site is served from. '/' for Vercel and local dev; GitHub Pages
  // builds with BASE_PATH=/Portfolio-site/ (see .github/workflows/deploy-pages.yml).
  const base = `/${(env.BASE_PATH ?? '').replace(/^\/+|\/+$/g, '')}/`.replace(/\/+/g, '/')
  return {
    base,
    plugins: [react(), seo(env.VITE_SITE_URL), preloadFonts(base)],
    build: {
      // three.js (the hero rings) is a ~540 kB lazy chunk loaded after first paint.
      chunkSizeWarningLimit: 600,
      rolldownOptions: {
        output: {
          // Long-lived vendor chunks cache across content updates.
          codeSplitting: {
            groups: [
              { name: 'react', test: /node_modules[\\/](react|react-dom|react-router|scheduler)[\\/]/ },
              { name: 'gsap', test: /node_modules[\\/](gsap|@gsap)[\\/]/ },
            ],
          },
        },
      },
    },
  }
})
