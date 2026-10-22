/**
 * Abstract hero composition: a product canvas with a flow, a phone screen and
 * an annotation — a quiet nod to the work without pretending to be a real project.
 * PLACEHOLDER: swap for a portrait or real project composition if preferred.
 */
export function HeroComposition() {
  return (
    <svg className="hero-art" viewBox="0 0 720 560" role="img" aria-label="Abstract composition of a product canvas, a user flow and a phone screen">
      <defs>
        <linearGradient id="hero-art-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F4F0E8" stopOpacity="0.07" />
          <stop offset="1" stopColor="#F4F0E8" stopOpacity="0.015" />
        </linearGradient>
      </defs>

      {/* canvas */}
      <rect x="20" y="40" width="560" height="400" rx="22" fill="url(#hero-art-fade)" stroke="#F4F0E8" strokeOpacity="0.14" />
      <g stroke="#F4F0E8" strokeOpacity="0.06">
        {Array.from({ length: 9 }, (_, i) => (
          <line key={`v${i}`} x1={20 + (i + 1) * 56} y1="40" x2={20 + (i + 1) * 56} y2="440" />
        ))}
        {Array.from({ length: 6 }, (_, i) => (
          <line key={`h${i}`} x1="20" y1={40 + (i + 1) * 57} x2="580" y2={40 + (i + 1) * 57} />
        ))}
      </g>
      <text x="44" y="74" fill="#B9BDB8" fontFamily="JetBrains Mono Variable, monospace" fontSize="11" letterSpacing="1.2">
        FLOW / ONBOARDING — V3
      </text>

      {/* flow */}
      <g fontFamily="Inter Variable, sans-serif" fontSize="12">
        <rect x="56" y="120" width="128" height="64" rx="12" fill="#222528" stroke="#F4F0E8" strokeOpacity="0.16" />
        <rect x="72" y="140" width="64" height="7" rx="3.5" fill="#F4F0E8" fillOpacity="0.8" />
        <rect x="72" y="156" width="92" height="6" rx="3" fill="#F4F0E8" fillOpacity="0.3" />

        <rect x="236" y="120" width="128" height="64" rx="12" fill="#B6E878" />
        <rect x="252" y="140" width="72" height="7" rx="3.5" fill="#151719" />
        <rect x="252" y="156" width="88" height="6" rx="3" fill="#151719" fillOpacity="0.45" />

        <rect x="236" y="232" width="128" height="64" rx="12" fill="#222528" stroke="#F4F0E8" strokeOpacity="0.16" />
        <rect x="252" y="252" width="56" height="7" rx="3.5" fill="#F4F0E8" fillOpacity="0.8" />
        <rect x="252" y="268" width="80" height="6" rx="3" fill="#F4F0E8" fillOpacity="0.3" />

        <path d="M184 152 H236 M300 184 V232" stroke="#B6E878" strokeWidth="1.5" fill="none" />
        <circle cx="236" cy="152" r="3.5" fill="#B6E878" />
        <circle cx="300" cy="232" r="3.5" fill="#B6E878" />
        <path d="M364 264 C 400 264, 404 340, 440 340" stroke="#F4F0E8" strokeOpacity="0.35" strokeDasharray="4 5" fill="none" />
      </g>

      {/* annotation */}
      <g>
        <circle cx="120" cy="330" r="14" fill="none" stroke="#B6E878" strokeOpacity="0.8" />
        <text x="114" y="335" fill="#B6E878" fontFamily="JetBrains Mono Variable, monospace" fontSize="12">
          1
        </text>
        <rect x="146" y="318" width="110" height="7" rx="3.5" fill="#F4F0E8" fillOpacity="0.55" />
        <rect x="146" y="334" width="76" height="6" rx="3" fill="#F4F0E8" fillOpacity="0.25" />
      </g>

      {/* phone */}
      <g transform="translate(440 150)">
        <rect width="236" height="390" rx="34" fill="#0F1112" stroke="#F4F0E8" strokeOpacity="0.2" />
        <rect x="10" y="10" width="216" height="370" rx="26" fill="#F4F0E8" />
        <rect x="90" y="22" width="56" height="8" rx="4" fill="#242723" fillOpacity="0.2" />
        <rect x="28" y="58" width="112" height="14" rx="5" fill="#242723" />
        <rect x="28" y="82" width="150" height="8" rx="4" fill="#62645D" fillOpacity="0.6" />
        <rect x="28" y="110" width="180" height="6" rx="3" fill="#242723" fillOpacity="0.12" />
        <rect x="28" y="110" width="108" height="6" rx="3" fill="#44701A" />
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(28 ${136 + i * 58})`}>
            <rect width="180" height="46" rx="12" fill="#FFFFFF" fillOpacity={i === 0 ? 1 : 0.6} stroke="#242723" strokeOpacity={i === 0 ? 0.9 : 0.1} />
            <circle cx="24" cy="23" r="9" fill={i === 0 ? '#B6E878' : '#242723'} fillOpacity={i === 0 ? 1 : 0.12} />
            <rect x="44" y="16" width={84 - i * 10} height="7" rx="3.5" fill="#242723" fillOpacity="0.85" />
            <rect x="44" y="28" width="100" height="5" rx="2.5" fill="#242723" fillOpacity="0.3" />
          </g>
        ))}
        <rect x="28" y="318" width="180" height="40" rx="20" fill="#242723" />
        <rect x="88" y="334" width="60" height="8" rx="4" fill="#F4F0E8" />
      </g>

      {/* cursor */}
      <g transform="translate(330 196)">
        <path d="M0 0 L0 22 L6 16 L11 27 L15 25 L10 14 L18 14 Z" fill="#F4F0E8" stroke="#151719" strokeWidth="1.5" strokeLinejoin="round" />
      </g>
    </svg>
  )
}
