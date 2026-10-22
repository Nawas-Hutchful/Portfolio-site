import { useId, type ReactNode } from 'react'
import type { ArtVariant, Tone } from '../../data/types'
import './art.css'

interface ArtProps {
  variant: ArtVariant
  tone?: Tone
  /** Accessible description. Empty string marks the artwork as decorative. */
  label?: string
  className?: string
}

/**
 * Generated placeholder compositions for project imagery. They are drawn in
 * SVG so they stay crisp, weigh almost nothing and never "fail to load".
 * Replace them by setting `src` on a Visual in src/data/projects.ts.
 */
export function Art({ variant, tone = 'lime', label = '', className = '' }: ArtProps) {
  const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true }
  const glowId = `art-glow-${useId().replace(/:/g, '')}`
  return (
    <svg
      className={`art art--${tone} ${className}`}
      viewBox="0 0 1600 1000"
      preserveAspectRatio="xMidYMid slice"
      xmlns="http://www.w3.org/2000/svg"
      {...a11y}
    >
      <defs>
        <radialGradient id={glowId}>
          <stop offset="0" className="art__glow-stop" />
          <stop offset="1" className="art__glow-stop" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1600" height="1000" className="art__bg" />
      <circle cx="1240" cy="180" r="620" fill={`url(#${glowId})`} />
      <g className="art__grid">
        {Array.from({ length: 15 }, (_, i) => (
          <line key={i} x1={i * 120 + 40} y1="0" x2={i * 120 + 40} y2="1000" />
        ))}
      </g>
      {RENDER[variant]()}
    </svg>
  )
}

/* ---------- compositions ---------- */

function Phone({ x, y, scale = 1, accent = 0 }: { x: number; y: number; scale?: number; accent?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect width="320" height="660" rx="44" className="art__device" />
      <rect x="14" y="14" width="292" height="632" rx="32" className="art__screen" />
      <rect x="120" y="30" width="80" height="10" rx="5" className="art__muted" />
      <rect x="38" y="82" width="150" height="22" rx="6" className="art__ink" />
      <rect x="38" y="116" width="210" height="12" rx="6" className="art__muted" />
      <rect x="38" y="158" width="244" height="8" rx="4" className="art__track" />
      <rect x="38" y="158" width={120 + accent * 50} height="8" rx="4" className="art__accent" />
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={`translate(38 ${206 + i * 88})`}>
          <rect width="244" height="72" rx="16" className="art__card" />
          <circle cx="36" cy="36" r="14" className={i === accent ? 'art__accent' : 'art__track'} />
          <rect x="66" y="24" width={110 - i * 12} height="10" rx="5" className="art__ink" />
          <rect x="66" y="42" width="140" height="8" rx="4" className="art__muted" />
        </g>
      ))}
      <rect x="38" y="572" width="244" height="52" rx="26" className="art__accent" />
      <rect x="122" y="593" width="76" height="10" rx="5" className="art__on-accent" />
    </g>
  )
}

const RENDER: Record<ArtVariant, () => ReactNode> = {
  mobile: () => (
    <g>
      <Phone x={300} y={240} scale={0.92} accent={1} />
      <Phone x={640} y={150} accent={0} />
      <Phone x={1010} y={240} scale={0.92} accent={2} />
    </g>
  ),

  web: () => (
    <g transform="translate(200 150)">
      <rect width="1200" height="760" rx="20" className="art__device" />
      <rect x="1" y="1" width="1198" height="56" rx="20" className="art__screen" />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={34 + i * 24} cy="29" r="7" className="art__track" />
      ))}
      <rect x="0" y="56" width="1200" height="704" className="art__screen" />
      <rect x="24" y="80" width="220" height="656" rx="14" className="art__card" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x="48" y={112 + i * 44} width={i === 1 ? 172 : 140 - i * 6} height="14" rx="7" className={i === 1 ? 'art__accent' : 'art__muted'} />
      ))}
      <rect x="276" y="88" width="260" height="26" rx="8" className="art__ink" />
      <rect x="276" y="126" width="380" height="12" rx="6" className="art__muted" />
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${276 + i * 304} 170)`}>
          <rect width="284" height="140" rx="16" className="art__card" />
          <rect x="24" y="28" width="90" height="10" rx="5" className="art__muted" />
          <rect x="24" y="58" width={120 + i * 20} height="30" rx="8" className={i === 0 ? 'art__accent' : 'art__ink'} />
        </g>
      ))}
      <rect x="276" y="334" width="892" height="400" rx="16" className="art__card" />
      <polyline
        points="310,660 410,610 510,630 610,540 710,560 810,470 910,500 1010,420 1120,440"
        className="art__line"
        fill="none"
      />
      {[0, 1, 2, 3].map((i) => (
        <line key={i} x1="310" x2="1140" y1={400 + i * 80} y2={400 + i * 80} className="art__hair" />
      ))}
    </g>
  ),

  system: () => (
    <g transform="translate(180 160)">
      <rect width="560" height="680" rx="24" className="art__card" />
      <text x="48" y="300" className="art__type">
        Aa
      </text>
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x="48" y={380 + i * 56} width={420 - i * 80} height={20 - i * 3} rx="6" className={i === 0 ? 'art__ink' : 'art__muted'} />
      ))}
      <g transform="translate(600 0)">
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={i * 160} y="0" width="140" height="140" rx="20" className={['art__accent', 'art__ink', 'art__track', 'art__device'][i]} />
        ))}
        <rect x="0" y="180" width="620" height="200" rx="24" className="art__card" />
        <rect x="40" y="226" width="180" height="52" rx="26" className="art__accent" />
        <rect x="240" y="226" width="160" height="52" rx="26" className="art__outline" fill="none" />
        <rect x="40" y="306" width="360" height="40" rx="10" className="art__outline" fill="none" />
        <g transform="translate(470 238)">
          <rect width="96" height="52" rx="26" className="art__accent" />
          <circle cx="70" cy="26" r="19" className="art__on-accent" />
        </g>
        <rect x="0" y="420" width="300" height="260" rx="24" className="art__card" />
        <rect x="320" y="420" width="300" height="260" rx="24" className="art__card" />
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={70 + i * 56} cy="490" r="26" className={i === 0 ? 'art__accent' : 'art__track'} />
        ))}
        <rect x="40" y="560" width="200" height="12" rx="6" className="art__ink" />
        <rect x="40" y="590" width="150" height="10" rx="5" className="art__muted" />
        <rect x="360" y="460" width="220" height="120" rx="14" className="art__track" />
        <rect x="360" y="604" width="160" height="12" rx="6" className="art__ink" />
      </g>
    </g>
  ),

  flow: () => (
    <g>
      {[
        [180, 430],
        [500, 260],
        [500, 600],
        [860, 430],
        [1200, 430],
      ].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <rect width="240" height="140" rx="20" className={i === 3 ? 'art__accent' : 'art__card'} />
          <rect x="28" y="40" width="120" height="14" rx="7" className={i === 3 ? 'art__on-accent' : 'art__ink'} />
          <rect x="28" y="70" width="170" height="10" rx="5" className={i === 3 ? 'art__on-accent' : 'art__muted'} />
        </g>
      ))}
      <path d="M420 500 C 460 500, 460 330, 500 330 M420 500 C 460 500, 460 670, 500 670 M740 330 C 800 330, 800 500, 860 500 M740 670 C 800 670, 800 500, 860 500 M1100 500 L1200 500" className="art__line" fill="none" />
      {[
        [500, 330],
        [500, 670],
        [860, 500],
        [1200, 500],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="7" className="art__ink" />
      ))}
    </g>
  ),

  wireframe: () => (
    <g transform="translate(220 140)">
      {[0, 1, 2].map((col) => (
        <g key={col} transform={`translate(${col * 400} ${col === 1 ? -20 : 20})`}>
          <rect width="360" height="720" rx="28" className="art__outline art__dash" fill="none" />
          <rect x="30" y="40" width="300" height="200" rx="12" className="art__track" />
          <path d="M30 40 L330 240 M330 40 L30 240" className="art__hair" />
          {[0, 1, 2, 3, 4].map((r) => (
            <rect key={r} x="30" y={280 + r * 40} width={300 - ((r * 37 + col * 23) % 120)} height="12" rx="6" className="art__muted" />
          ))}
          <rect x="30" y="620" width="300" height="56" rx="28" className={col === 2 ? 'art__accent' : 'art__outline'} fill={col === 2 ? undefined : 'none'} />
        </g>
      ))}
    </g>
  ),

  research: () => (
    <g>
      {[
        [220, 240, 0],
        [380, 260, 1],
        [260, 420, 1],
        [720, 220, 0],
        [880, 240, 2],
        [760, 400, 1],
        [1180, 300, 2],
        [1100, 470, 0],
        [380, 640, 0],
        [900, 620, 1],
      ].map(([x, y, k], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${(i % 3) - 1} 80 80)`}>
          <rect width="170" height="150" rx="6" className={['art__accent', 'art__card', 'art__track'][k]} />
          <rect x="20" y="28" width="110" height="10" rx="5" className={k === 0 ? 'art__on-accent' : 'art__ink'} />
          <rect x="20" y="50" width="90" height="8" rx="4" className={k === 0 ? 'art__on-accent' : 'art__muted'} />
        </g>
      ))}
    </g>
  ),

  map: () => (
    <g>
      <g transform="translate(680 150)">
        <rect width="240" height="96" rx="18" className="art__accent" />
        <rect x="40" y="42" width="160" height="12" rx="6" className="art__on-accent" />
      </g>
      <path d="M800 246 V320 H360 V380 M800 320 V380 M800 320 H1240 V380" className="art__line" fill="none" />
      {[240, 680, 1120].map((x, i) => (
        <g key={x} transform={`translate(${x} 380)`}>
          <rect width="240" height="86" rx="16" className="art__card" />
          <rect x="32" y="36" width="140" height="12" rx="6" className="art__ink" />
          <path d={`M120 86 V140 M60 140 H180 M60 140 V180 M180 140 V180`} className="art__hair" fill="none" />
          {[0, 1].map((j) => (
            <g key={j} transform={`translate(${j * 120} 180)`}>
              <rect width="110" height="70" rx="12" className="art__outline" fill="none" />
              <rect x="20" y="30" width={60 - i * 6} height="10" rx="5" className="art__muted" />
            </g>
          ))}
          {[0, 1, 2].map((k) => (
            <rect key={k} x={k * 82} y="290" width="70" height="44" rx="10" className="art__track" />
          ))}
        </g>
      ))}
    </g>
  ),
}
