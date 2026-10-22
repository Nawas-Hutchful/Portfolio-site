/**
 * Personal content for the portfolio.
 *
 * Everything marked PLACEHOLDER must be replaced with real details before
 * publishing. Optional fields left as '' (or empty arrays) are hidden by the UI,
 * so nothing broken or invented is ever shown.
 */

export interface SocialLink {
  label: string
  href: string
}

export const portfolio = {
  // PLACEHOLDER: name, monogram and title. Also update <title> in index.html
  // and the letters in public/favicon.svg.
  name: 'Your Name',
  monogram: 'YN',
  title: 'Product Designer',
  // PLACEHOLDER: city / time zone, e.g. 'Accra, Ghana'. Leave '' to hide.
  location: '',

  // PLACEHOLDER: the address the "Email me" button opens.
  email: 'hello@example.com',

  // PLACEHOLDER: add real profile URLs. Links with an empty href are not rendered.
  socials: [
    { label: 'LinkedIn', href: '' },
    { label: 'Read.cv', href: '' },
    { label: 'Dribbble', href: '' },
  ] as SocialLink[],

  // PLACEHOLDER: put your CV in /public (e.g. '/cv.pdf') and set the path here. '' hides the link.
  cvUrl: '',

  // Only set `open: true` when it reflects your actual status.
  availability: {
    open: false,
    label: 'Available for new projects',
  },

  hero: {
    label: 'Product Designer',
    // Line breaks are deliberate: each string is one line of the headline.
    headline: ['Designing digital', 'experiences that', 'feel effortless.'],
    intro:
      'I design products that start from real user needs and end in interfaces people understand at a glance — clear, useful, and quietly well made.',
  },

  philosophy: {
    statement: [
      'Good design is not just how a',
      'product looks. It is how naturally',
      'people understand and use it.',
    ],
    body: 'My work starts with understanding the people who will use a product and the context they use it in. From there I simplify — untangling complex flows, removing what does not earn its place, and connecting what the business needs with what users actually need to get done.',
    capabilities: [
      { title: 'Product strategy', detail: 'Framing the right problem and aligning teams on what success looks like.' },
      { title: 'UX research', detail: 'Interviews, usability tests and synthesis that turn observations into decisions.' },
      { title: 'Interaction design', detail: 'Flows, states and behaviours that make complex tasks feel straightforward.' },
      { title: 'Interface design', detail: 'Typography, hierarchy and systems that stay consistent as products grow.' },
      { title: 'Prototyping & validation', detail: 'Testing ideas early with prototypes at the right level of fidelity.' },
    ],
  },

  process: [
    {
      number: '01',
      title: 'Discover',
      detail: 'Understand users, context, business goals, and existing pain points.',
      activities: ['Stakeholder interviews', 'User interviews', 'Analytics review', 'Competitive audit'],
    },
    {
      number: '02',
      title: 'Define',
      detail: 'Synthesize findings, prioritize problems, and establish clear requirements.',
      activities: ['Affinity mapping', 'Journey maps', 'Problem statements', 'Success criteria'],
    },
    {
      number: '03',
      title: 'Explore',
      detail: 'Generate ideas, map flows, create wireframes, and evaluate alternatives.',
      activities: ['Sketching', 'User flows', 'Information architecture', 'Wireframes'],
    },
    {
      number: '04',
      title: 'Design and validate',
      detail: 'Build prototypes, test usability, refine interfaces, and address feedback.',
      activities: ['Interactive prototypes', 'Usability testing', 'Visual design', 'Iteration'],
    },
    {
      number: '05',
      title: 'Deliver and improve',
      detail: 'Prepare handoff, collaborate with developers, and evaluate the experience after implementation.',
      activities: ['Specs & handoff', 'Design QA', 'Design system updates', 'Post-launch review'],
    },
  ],

  about: {
    // PLACEHOLDER: replace with your own biography. Do not add employers,
    // degrees or years of experience here unless they are accurate.
    bio: [
      'I am a product designer who enjoys the messy beginning of a problem as much as the polish at the end. I work closely with researchers, engineers and product managers to turn unclear needs into products people can rely on.',
      'Outside of client work I sketch, read about cognitive psychology, and collect examples of everyday interfaces that get the small things right.',
    ],
    // PLACEHOLDER: a real portrait. Leave src '' to show the generated composition.
    portrait: { src: '', alt: 'Portrait of Your Name', width: 900, height: 1125 },
    principles: [
      { title: 'Clarity over cleverness', detail: 'If people have to think about the interface, it is in the way.' },
      { title: 'Evidence before opinion', detail: 'Research and testing settle debates faster than taste.' },
      { title: 'Design with the build in mind', detail: 'Good handoff starts in the first conversation with engineering.' },
    ],
    capabilityGroups: [
      { title: 'Research', items: ['User interviews', 'Usability testing', 'Journey mapping', 'Synthesis'] },
      { title: 'Design', items: ['Interaction design', 'Information architecture', 'Visual design', 'Design systems'] },
      { title: 'Prototyping', items: ['Clickable prototypes', 'Motion studies', 'Front-end prototypes'] },
    ],
    tools: ['Figma', 'FigJam', 'Maze', 'Notion', 'Jira', 'Protopie', 'HTML & CSS'],
    // PLACEHOLDER: add real roles, e.g. { period: '2022 — Now', role: 'Product Designer', org: 'Company' }.
    experience: [] as { period: string; role: string; org: string }[],
    // PLACEHOLDER: add real education, e.g. { period: '2018 — 2021', title: 'BA Design', org: 'University' }.
    education: [] as { period: string; title: string; org: string }[],
  },

  contact: {
    headline: ['Have a good problem', 'to solve? Let’s talk.'],
    body: 'I’m interested in product roles, freelance collaborations and conversations about design. The fastest way to reach me is email.',
  },
}

export type Portfolio = typeof portfolio

export const visibleSocials = portfolio.socials.filter((s) => s.href.trim() !== '')
