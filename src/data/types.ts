/**
 * Content model for the portfolio. Everything the site renders is typed here,
 * so a missing or misspelled field in projects.ts / portfolio.ts fails the build.
 */

/** Placeholder compositions drawn in code when no real image is supplied. */
export type ArtVariant = 'mobile' | 'web' | 'system' | 'flow' | 'wireframe' | 'research' | 'map'

export type Tone = 'lime' | 'sand' | 'slate' | 'clay'

export interface ImageSource {
  type: 'image/avif' | 'image/webp'
  srcSet: string
}

export interface Visual {
  /** Path to a real image (e.g. '/work/fieldnote/cover.jpg'). Omit to show the generated placeholder. */
  src?: string
  /** Optional responsive srcset for `src`, e.g. 'cover-800.jpg 800w, cover-1600.jpg 1600w'. */
  srcSet?: string
  /** Optional modern-format alternatives, served via <picture>. */
  sources?: ImageSource[]
  /** Describe what the image shows. Use '' only for purely decorative images. */
  alt: string
  /** Intrinsic size: sets the aspect ratio so the layout does not shift while loading. */
  width: number
  height: number
  /** Placeholder composition used when `src` is missing or fails to load. */
  art: ArtVariant
}

export interface Figure extends Visual {
  caption?: string
}

/**
 * Only add an outcome you can verify (analytics, research report, client sign-off).
 * `source` says where the number comes from and is shown next to it.
 */
export interface VerifiedOutcome {
  value: string
  label: string
  source: string
}

export interface TitledText {
  title: string
  detail: string
}

export interface CaseStudy {
  timeline: string
  team: string
  platform: string
  overview: string
  problem: { statement: string; detail: string }
  users: { summary: string; segments: { name: string; context: string }[] }
  research: { approach: string; methods: string[]; findings: TitledText[] }
  challenges: TitledText[]
  flows: { summary: string; figures: Figure[] }
  exploration: {
    summary: string
    comparison?: { before: Figure; after: Figure; note: string }
    figures: Figure[]
  }
  finalDesign: { summary: string; highlights: TitledText[]; figures: Figure[] }
  /** Omit entirely until the project has been validated. */
  validation?: { summary: string; outcomes: VerifiedOutcome[] }
  /** Only real, attributable quotes with permission to publish. */
  quote?: { text: string; attribution: string }
  lessons: string[]
}

export type ProjectCategory = 'Mobile' | 'Web'

export interface Project {
  slug: string
  title: string
  summary: string
  category: ProjectCategory
  year: string
  role: string
  tools: string[]
  tone: Tone
  cover: Visual
  /** Shown on the card only when verified. */
  outcome?: VerifiedOutcome
  /** Featured projects get a full-width slot in Selected Work. */
  featured?: boolean
  /** True while the project is sample content. Shows a "placeholder" note on the case study. */
  isPlaceholder?: boolean
  caseStudy: CaseStudy
}
