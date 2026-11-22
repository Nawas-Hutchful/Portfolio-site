import type { Visual } from '../../data/types'

/** Longest side of a cover picture, in pixels. Sharp enough to fill the screen at the end of a zoom. */
const MAX_SIDE = 1600

// Presentation properties the placeholder artwork sets through CSS classes.
// They have to be copied onto each element, because an SVG drawn as an image
// can't see the page's stylesheets.
const SVG_PROPS = [
  'fill',
  'fill-opacity',
  'stroke',
  'stroke-width',
  'stroke-opacity',
  'stroke-dasharray',
  'stroke-linecap',
  'stroke-linejoin',
  'opacity',
  'stop-color',
  'stop-opacity',
  'font-family',
  'font-size',
  'font-weight',
  'letter-spacing',
] as const

function canvasFor(width: number, height: number) {
  const scale = Math.min(1, MAX_SIDE / Math.max(width, height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(width * scale)
  canvas.height = Math.round(height * scale)
  return canvas
}

async function loadImage(src: string) {
  const img = new Image()
  img.decoding = 'async'
  img.src = src
  await img.decode()
  return img
}

/** Draws a rendered placeholder `<svg>` (from the Art component) into a canvas. */
async function rasterizeSvg(svg: SVGSVGElement, width: number, height: number) {
  const clone = svg.cloneNode(true) as SVGSVGElement
  const from = [svg, ...svg.querySelectorAll('*')]
  const to = [clone, ...clone.querySelectorAll('*')]
  from.forEach((el, i) => {
    const style = getComputedStyle(el)
    const target = to[i] as SVGElement
    SVG_PROPS.forEach((prop) => {
      const value = style.getPropertyValue(prop)
      if (value) target.style.setProperty(prop, value)
    })
  })
  clone.removeAttribute('class')
  clone.setAttribute('width', String(width))
  clone.setAttribute('height', String(height))
  clone.setAttribute('preserveAspectRatio', 'xMidYMid slice')

  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(clone)], { type: 'image/svg+xml' }))
  try {
    const img = await loadImage(url)
    const canvas = canvasFor(width, height)
    canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height)
    return canvas
  } finally {
    URL.revokeObjectURL(url)
  }
}

/**
 * A project's cover as a canvas: the real image when it has one, otherwise
 * the generated artwork already rendered (hidden) on the page.
 */
export async function coverCanvas(visual: Visual, placeholder: SVGSVGElement | null) {
  if (visual.src) {
    try {
      const img = await loadImage(visual.src)
      const canvas = canvasFor(visual.width, visual.height)
      const ctx = canvas.getContext('2d')!
      // Cover-fit, like the page's <img>, in case the file's ratio differs from width/height.
      const s = Math.max(canvas.width / img.naturalWidth, canvas.height / img.naturalHeight)
      const w = img.naturalWidth * s
      const h = img.naturalHeight * s
      ctx.drawImage(img, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h)
      return canvas
    } catch {
      // Falls through to the placeholder, as the page does when an image fails.
    }
  }
  if (!placeholder) throw new Error('No cover image or placeholder artwork')
  return rasterizeSvg(placeholder, visual.width, visual.height)
}
