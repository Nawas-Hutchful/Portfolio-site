import type { ArtVariant, Figure, Project } from './types.ts'

/**
 * Selected work.
 *
 * PLACEHOLDER: all four projects below are sample content that shows how a
 * case study is structured. Replace them with your own projects (3–5 work
 * best). They intentionally contain no metrics, client names or quotes —
 * add those only when they are real and you have permission to share them.
 *
 * To use real images, put them in /public/work/<slug>/ and set `src` (plus
 * `srcSet` / `sources` for responsive or AVIF/WebP versions) on any visual.
 * Keep `width` / `height` matching the image so the layout stays stable.
 */

const fig = (art: ArtVariant, caption: string, alt = caption, width = 1600, height = 1000): Figure => ({
  art,
  caption,
  alt,
  width,
  height,
})

export const projects: Project[] = [
  {
    slug: 'fieldnote',
    title: 'Fieldnote',
    summary: 'An offline-first mobile app that helps community health workers record household visits in low-connectivity areas.',
    category: 'Mobile',
    year: '2025',
    role: 'Lead product designer',
    tools: ['Figma', 'Maze', 'FigJam'],
    tone: 'lime',
    featured: true,
    isPlaceholder: true,
    cover: { art: 'mobile', alt: 'Three phone screens from the Fieldnote app showing a visit checklist', width: 1600, height: 900 },
    caseStudy: {
      timeline: '14 weeks',
      team: '1 designer, 1 researcher, 3 engineers, 1 PM',
      platform: 'Android',
      overview:
        'Fieldnote replaces paper visit forms with a guided mobile flow that works without a connection and syncs when one becomes available. The project covered research, information architecture, interaction design and a design-system foundation for the engineering team.',
      problem: {
        statement: 'Health workers were spending more time on paperwork than with the families they visited.',
        detail:
          'Visit records were filled in on paper and re-typed at the end of each week. Data arrived late, forms were often incomplete, and supervisors had little visibility into which households still needed follow-up.',
      },
      users: {
        summary: 'Two groups shaped the design: the health workers who record visits, and the supervisors who plan follow-up from that data.',
        segments: [
          { name: 'Community health workers', context: 'Walk between households all day, often in bright sunlight, with intermittent mobile data and shared, low-end Android phones.' },
          { name: 'Supervisors', context: 'Plan weekly routes and escalate urgent cases. Need to see what changed since the last sync, not every record.' },
        ],
      },
      research: {
        approach: 'We spent time alongside health workers during visits before designing anything, then tested paper prototypes in the same conditions the app would be used in.',
        methods: ['Contextual inquiry', 'Semi-structured interviews', 'Paper-form audit', 'Paper prototype tests', 'Supervisor workshops'],
        findings: [
          { title: 'Connectivity is the exception', detail: 'Any step that waited on the network stalled the visit, so every action had to work offline first.' },
          { title: 'Forms were read aloud', detail: 'Workers asked questions conversationally. A rigid form order made conversations feel like interrogations.' },
          { title: 'Follow-ups were remembered, not recorded', detail: 'The most important information — what to check next time — had no field on the paper form.' },
        ],
      },
      challenges: [
        { title: 'Designing for interruption', detail: 'Visits are interrupted constantly. Progress had to save on every input and resume exactly where it stopped.' },
        { title: 'Sync without anxiety', detail: 'People needed to trust that their records were safe without understanding how syncing works.' },
        { title: 'Readable outdoors', detail: 'Contrast, type size and touch targets were chosen for direct sunlight and one-handed use.' },
      ],
      flows: {
        summary: 'The visit flow was reorganised around conversation topics rather than form sections, with a persistent follow-up note available from every step.',
        figures: [
          fig('flow', 'Visit flow, from household selection to follow-up note'),
          fig('map', 'Information architecture for worker and supervisor views'),
        ],
      },
      exploration: {
        summary: 'Early concepts tested a single long form, a card-per-question model and a topic-based checklist. The checklist balanced speed with the freedom to follow the conversation.',
        comparison: {
          before: fig('wireframe', 'Concept A: single scrolling form', 'Wireframe of a single scrolling form'),
          after: fig('mobile', 'Concept C: topic-based checklist', 'Wireframe of a topic-based checklist'),
          note: 'The checklist let workers jump between topics without losing their place.',
        },
        figures: [fig('wireframe', 'Low-fidelity wireframes from the first test round'), fig('wireframe', 'Sync-state explorations')],
      },
      finalDesign: {
        summary: 'The final interface keeps the current household, progress and sync state visible at all times, and uses large, high-contrast controls throughout.',
        highlights: [
          { title: 'Topic checklist', detail: 'Questions grouped by topic, completed in any order, with clear progress.' },
          { title: 'Follow-up first', detail: 'A follow-up note is one tap away from every screen and surfaces on the next visit.' },
          { title: 'Quiet sync status', detail: 'A single status line explains what is saved locally and what has been sent.' },
        ],
        figures: [
          fig('mobile', 'Household overview and visit checklist', 'Phone screens showing the household overview and visit checklist', 1600, 1100),
          fig('mobile', 'Follow-up note and sync status', 'Phone screens showing the follow-up note and sync status'),
          fig('system', 'Core components and type scale', 'Grid of interface components and a type scale'),
        ],
      },
      validation: {
        summary: 'PLACEHOLDER: describe how the design was validated (for example, moderated usability tests with health workers) and add outcomes only when they are measured.',
        outcomes: [],
      },
      lessons: [
        'Testing in the real environment surfaced problems a lab never would — glare, interruptions and shared devices.',
        'Designing the empty, offline and error states first made the happy path simpler.',
        'Involving engineers in research sessions shortened handoff and reduced rework.',
      ],
    },
  },
  {
    slug: 'ledgerline',
    title: 'Ledgerline',
    summary: 'A calmer invoicing and cash-flow workspace for small studios that do their own bookkeeping.',
    category: 'Web',
    year: '2024',
    role: 'Product designer',
    tools: ['Figma', 'Notion', 'Protopie'],
    tone: 'sand',
    isPlaceholder: true,
    cover: { art: 'web', alt: 'Ledgerline dashboard showing invoices and a cash-flow chart', width: 1600, height: 1200 },
    caseStudy: {
      timeline: '10 weeks',
      team: '2 designers, 4 engineers, 1 PM',
      platform: 'Web (desktop first)',
      overview:
        'Ledgerline is a web app for small creative studios to send invoices, chase payments and understand upcoming cash flow without an accountant in the room.',
      problem: {
        statement: 'Studio owners avoided their finances because every tool made them feel like they were doing it wrong.',
        detail: 'Existing tools assumed accounting knowledge. Owners exported spreadsheets to answer simple questions like “can we afford to hire next month?”.',
      },
      users: {
        summary: 'Owners and producers at studios of two to fifteen people, managing finances part-time between client work.',
        segments: [
          { name: 'Studio owners', context: 'Want a weekly picture of money in and out, and dread the admin of chasing late invoices.' },
          { name: 'Producers', context: 'Create invoices from project milestones and need them to match what was agreed with clients.' },
        ],
      },
      research: {
        approach: 'Interviews and diary studies over three weeks captured how studios actually handled money, followed by card sorting to shape navigation.',
        methods: ['Interviews', 'Diary study', 'Card sorting', 'Tree testing'],
        findings: [
          { title: 'Questions, not reports', detail: 'People came with specific questions; dashboards full of charts did not answer them.' },
          { title: 'Chasing is emotional', detail: 'Reminding clients to pay felt awkward, so it was postponed until it became urgent.' },
          { title: 'Language was a barrier', detail: 'Accounting terms caused hesitation. Plain language increased confidence in tree tests.' },
        ],
      },
      challenges: [
        { title: 'Simplicity without hiding detail', detail: 'Plain summaries had to lead to the underlying numbers for owners who wanted them.' },
        { title: 'Polite automation', detail: 'Payment reminders needed to feel personal and stay under the owner’s control.' },
      ],
      flows: {
        summary: 'Navigation was restructured around three questions: what is owed, what is due, and what is coming.',
        figures: [fig('map', 'Navigation model built from card-sort results'), fig('flow', 'Invoice creation and reminder flow')],
      },
      exploration: {
        summary: 'We explored a chart-led dashboard against a question-led overview. The question-led version tested as easier to scan.',
        comparison: {
          before: fig('wireframe', 'Chart-led dashboard concept', 'Wireframe of a dashboard made of charts'),
          after: fig('web', 'Question-led overview', 'Wireframe of an overview organised by plain-language questions'),
          note: 'Leading with plain-language questions made the next action obvious.',
        },
        figures: [fig('wireframe', 'Reminder tone and scheduling explorations')],
      },
      finalDesign: {
        summary: 'A focused overview, invoice builder and reminder schedule, unified by a restrained component library.',
        highlights: [
          { title: 'Cash-flow outlook', detail: 'A forward-looking view of expected payments, written in plain language.' },
          { title: 'Reminder schedule', detail: 'Editable, friendly reminders that owners approve before anything is sent.' },
        ],
        figures: [
          fig('web', 'Overview with outlook and outstanding invoices', 'Desktop overview screen with cash-flow outlook'),
          fig('web', 'Invoice builder', 'Desktop invoice builder screen'),
          fig('system', 'Ledgerline component library', 'Component library tiles'),
        ],
      },
      lessons: [
        'Naming is design work: plain language did more for confidence than any visual change.',
        'Diary studies revealed timing patterns that interviews alone missed.',
      ],
    },
  },
  {
    slug: 'transit-pass',
    title: 'Transit Pass',
    summary: 'A redesigned ticketing flow for a city transit app, focused on buying the right fare in under a minute.',
    category: 'Mobile',
    year: '2024',
    role: 'Interaction designer',
    tools: ['Figma', 'Protopie', 'Maze'],
    tone: 'slate',
    isPlaceholder: true,
    cover: { art: 'mobile', alt: 'Transit Pass screens showing fare selection and a digital ticket', width: 1600, height: 1200 },
    caseStudy: {
      timeline: '8 weeks',
      team: '1 designer, 1 researcher, 2 engineers',
      platform: 'iOS and Android',
      overview: 'Transit Pass reworks how riders choose and buy fares, from first-time visitors to daily commuters.',
      problem: {
        statement: 'Riders could not tell which fare they needed, so many bought the wrong one or gave up at the station.',
        detail: 'The fare list mirrored internal fare codes rather than the journeys people were making.',
      },
      users: {
        summary: 'Commuters, occasional riders and visitors, often buying under time pressure at a stop.',
        segments: [
          { name: 'Daily commuters', context: 'Want their usual pass in one tap and a reminder before it expires.' },
          { name: 'Visitors', context: 'Do not know zones or fare types and need guidance in plain language.' },
        ],
      },
      research: {
        approach: 'Intercept interviews at stations and first-click tests on the existing fare list.',
        methods: ['Intercept interviews', 'First-click testing', 'Support-ticket review'],
        findings: [
          { title: 'Journeys, not fares', detail: 'People described where they were going, not which fare product they wanted.' },
          { title: 'Time pressure', detail: 'Most purchases happened within a few minutes of boarding.' },
        ],
      },
      challenges: [
        { title: 'Guidance without friction', detail: 'Visitors needed help; commuters needed speed. One flow had to serve both.' },
        { title: 'Ticket validity at a glance', detail: 'Inspectors and riders both needed to read a ticket’s status instantly.' },
      ],
      flows: {
        summary: 'A “Where are you going?” entry point recommends a fare, while saved fares stay one tap away for regulars.',
        figures: [fig('flow', 'Fare recommendation flow')],
      },
      exploration: {
        summary: 'We compared a fare-catalogue layout with a journey-first recommendation.',
        figures: [fig('wireframe', 'Fare-catalogue and journey-first wireframes'), fig('wireframe', 'Ticket validity states')],
      },
      finalDesign: {
        summary: 'Journey-first purchasing, a saved-fare shortcut and a high-contrast live ticket.',
        highlights: [
          { title: 'Journey-first', detail: 'Riders describe their trip; the app recommends the fare.' },
          { title: 'Live ticket', detail: 'Animated validity indicator readable from arm’s length.' },
        ],
        figures: [
          fig('mobile', 'Fare recommendation and checkout', 'Phone screens showing fare recommendation and checkout'),
          fig('mobile', 'Live ticket', 'Phone screen showing a live ticket'),
        ],
      },
      lessons: ['Matching users’ mental models mattered more than reducing the number of steps.'],
    },
  },
  {
    slug: 'atlas-design-system',
    title: 'Atlas Design System',
    summary: 'A shared design system that brought three product teams onto one set of components, tokens and guidelines.',
    category: 'Web',
    year: '2023',
    role: 'Design systems designer',
    tools: ['Figma', 'Storybook', 'Notion'],
    tone: 'clay',
    isPlaceholder: true,
    cover: { art: 'system', alt: 'Atlas components arranged on a grid with colour and type tokens', width: 1600, height: 1200 },
    caseStudy: {
      timeline: '6 months',
      team: '2 designers, 3 front-end engineers',
      platform: 'Web (React)',
      overview: 'Atlas consolidated duplicated UI across three products into a documented, accessible component library with design tokens shared between Figma and code.',
      problem: {
        statement: 'Three teams were building the same components three different ways.',
        detail: 'Inconsistencies confused users moving between products and slowed every team down.',
      },
      users: {
        summary: 'The system’s users are the designers and engineers who build with it, and ultimately the people using the products.',
        segments: [
          { name: 'Product designers', context: 'Need components that cover real cases, not just ideal states.' },
          { name: 'Front-end engineers', context: 'Need APIs that are predictable and accessible by default.' },
        ],
      },
      research: {
        approach: 'An interface inventory across all three products, followed by interviews with designers and engineers.',
        methods: ['Interface inventory', 'Team interviews', 'Accessibility audit'],
        findings: [
          { title: 'Duplication was hidden', detail: 'The inventory surfaced many variations of the same basic controls.' },
          { title: 'Trust needs documentation', detail: 'Teams adopted components they understood, not just ones that existed.' },
        ],
      },
      challenges: [
        { title: 'Adoption over completeness', detail: 'Shipping the most-used components first earned trust faster than a complete library.' },
        { title: 'One source of truth', detail: 'Tokens needed to flow from Figma to code without manual copying.' },
      ],
      flows: {
        summary: 'A contribution model defined how teams propose, review and release new components.',
        figures: [fig('flow', 'Component contribution workflow'), fig('map', 'Token architecture')],
      },
      exploration: {
        summary: 'Token naming and component API explorations, tested with engineers before release.',
        figures: [fig('system', 'Token naming explorations'), fig('wireframe', 'Component anatomy studies')],
      },
      finalDesign: {
        summary: 'A token-driven library with documentation for usage, accessibility and content guidelines.',
        highlights: [
          { title: 'Semantic tokens', detail: 'Colour, type and spacing named by purpose, not value.' },
          { title: 'Accessible by default', detail: 'Keyboard support and contrast checks built into each component.' },
        ],
        figures: [
          fig('system', 'Core component set', 'Grid of buttons, inputs and cards'),
          fig('web', 'Documentation site', 'Documentation page for a component'),
        ],
      },
      lessons: ['A design system is a product: it needs research, a roadmap and support, not just components.'],
    },
  },
]

export const getProject = (slug: string | undefined) => projects.find((p) => p.slug === slug)

export const getNextProject = (slug: string) => {
  const i = projects.findIndex((p) => p.slug === slug)
  return projects[(i + 1) % projects.length]
}

export const projectCategories = ['All', ...new Set(projects.map((p) => p.category))] as const
