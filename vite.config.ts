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
        .replace('content="/og-image.png"', `content="${base}/og-image.png"`)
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

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react(), seo(env.VITE_SITE_URL)],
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
