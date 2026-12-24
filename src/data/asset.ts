/**
 * The site can be served from the domain root (Vercel, `npm run dev`) or from a
 * sub-path such as https://user.github.io/Portfolio-site/ (GitHub Pages, built
 * with BASE_PATH=/Portfolio-site/). Files in /public are written in the data as
 * root paths ('/work/x/cover.jpg'); `asset()` puts the base in front of them.
 *
 * `import.meta.env` is missing when vite.config.ts imports the data, hence `?.`.
 */
export const BASE_URL: string = (import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? '/'

const prefix = BASE_URL.replace(/\/+$/, '')

/** '/work/x.jpg' → '/Portfolio-site/work/x.jpg' under a sub-path; unchanged at the root. */
export function asset(path: string): string
export function asset(path: string | undefined): string | undefined
export function asset(path: string | undefined) {
  if (!path || !path.startsWith('/') || path.startsWith('//') || !prefix) return path
  return path.startsWith(`${prefix}/`) ? path : `${prefix}${path}`
}

/** Applies `asset()` to every URL in a srcset ('a.jpg 800w, b.jpg 1600w'). */
export const assetSrcSet = (srcSet: string | undefined) =>
  srcSet
    ?.split(',')
    .map((part) => {
      const [url, ...descriptor] = part.trim().split(/\s+/)
      return [asset(url), ...descriptor].join(' ')
    })
    .join(', ')

/** Returns a copy of `value` with every `src` / `srcSet` field passed through the helpers above. */
export function withAssetBase<T>(value: T): T {
  if (!prefix) return value
  if (Array.isArray(value)) return value.map(withAssetBase) as T
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, v]) => {
        if (typeof v === 'string' && (key === 'src' || key === 'srcFull')) return [key, asset(v)]
        if (typeof v === 'string' && key === 'srcSet') return [key, assetSrcSet(v)]
        return [key, withAssetBase(v)]
      }),
    ) as T
  }
  return value
}
