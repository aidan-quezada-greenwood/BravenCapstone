import { Portrait } from './Portrait'
import { PEOPLE } from '../data/people'

const C = { navy: '#14284A', navy2: '#2B4A7A', terra: '#B5502D', blush: '#EDC3AE', blush2: '#E3A88E', ivory: '#F7F2E8', sage: '#8FA68E' }

/** Shallow banner for the Field Guide: a marked-up calendar and the people it is for. */
export function FieldGuideBanner({ className }: { className?: string }) {
  const cols = 9
  const rows = 3
  const marked = new Set(['1-2', '2-5', '0-6', '2-1'])
  return (
    <svg viewBox="0 0 1200 180" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
      <rect width="1200" height="180" fill={C.ivory} />
      <path d="M0 0 H300 C260 70 200 120 110 150 C60 168 20 176 0 180 Z" fill={C.terra} />
      <circle cx="210" cy="20" r="70" fill={C.blush2} opacity="0.7" />
      <path d="M760 180 C780 90 880 40 1000 40 C1090 40 1160 80 1200 120 V180 Z" fill={C.blush} />
      {/* calendar */}
      <g transform="translate(360 26) rotate(-4)">
        <rect width="360" height="150" fill="#FFFDF8" stroke={C.navy} strokeWidth="3" />
        {Array.from({ length: 10 }).map((_, i) => (
          <g key={i}>
            <rect x={22 + i * 34} y={-14} width="8" height="26" rx="4" fill={C.navy} />
          </g>
        ))}
        <line x1="0" y1="30" x2="360" y2="30" stroke={C.navy} strokeWidth="3" />
        {Array.from({ length: rows }).map((_, r) =>
          Array.from({ length: cols }).map((_, c) => (
            <rect
              key={`${r}-${c}`}
              x={c * 40}
              y={30 + r * 40}
              width="40"
              height="40"
              fill={marked.has(`${r}-${c}`) ? C.terra : 'none'}
              stroke={C.navy}
              strokeWidth="1.5"
            />
          )),
        )}
      </g>
      {/* hand and pen */}
      <g transform="translate(250 92) rotate(-18)">
        <rect x="140" y="-6" width="150" height="9" rx="4" fill={C.navy} transform="rotate(14 140 0)" />
        <path d="M0 40 C30 10 90 0 150 12 C170 16 172 40 150 44 C110 52 60 64 20 80 Z" fill={C.navy2} />
        <path d="M-40 70 L20 40 L30 84 L-20 110 Z" fill={C.navy} />
      </g>
      {/* people */}
      {[
        { x: 880, s: 1.0, head: C.navy, body: C.terra },
        { x: 980, s: 1.12, head: C.navy2, body: C.navy },
        { x: 1090, s: 0.96, head: C.navy, body: C.blush2 },
      ].map((p, i) => (
        <g key={i} transform={`translate(${p.x} 196) scale(${p.s})`}>
          <path d="M-56 0 C-56 -60 -34 -86 0 -86 C34 -86 56 -60 56 0 Z" fill={p.body} />
          <circle cx="0" cy="-112" r="28" fill={p.head} />
        </g>
      ))}
    </svg>
  )
}

/** Home opening image: an arrangement of community members in conversation. */
export function CommunityScene({ className }: { className?: string }) {
  const [renee, marcus, priya, daniel, sofia, jordan, amina] = PEOPLE
  return (
    <div className={`scene ${className ?? ''}`} aria-hidden="true">
      <svg className="scene-bg" viewBox="0 0 600 560" preserveAspectRatio="xMidYMid slice">
        <rect width="600" height="560" fill={C.blush} />
        <circle cx="470" cy="120" r="150" fill={C.terra} />
        <path d="M0 400 C120 330 260 360 360 430 C440 486 520 500 600 480 V560 H0 Z" fill={C.navy} />
        <path d="M60 80 h140 v100 h-140z" fill="none" stroke={C.navy} strokeWidth="3" />
        <path d="M60 113 h140 M60 146 h140 M107 80 v100 M153 80 v100" stroke={C.navy} strokeWidth="1.5" />
        <rect x="107" y="113" width="46" height="33" fill={C.navy} />
      </svg>
      <div className="scene-p p-main"><Portrait spec={renee.portrait} size="100%" shape="arch" /></div>
      <div className="scene-p p-a"><Portrait spec={sofia.portrait} size="100%" shape="circle" /></div>
      <div className="scene-p p-b"><Portrait spec={marcus.portrait} size="100%" shape="circle" /></div>
      <div className="scene-p p-c"><Portrait spec={priya.portrait} size="100%" shape="arch" /></div>
      <div className="scene-p p-d"><Portrait spec={daniel.portrait} size="100%" shape="circle" /></div>
      <div className="scene-p p-e"><Portrait spec={jordan.portrait} size="100%" shape="circle" /></div>
      <div className="scene-p p-f"><Portrait spec={amina.portrait} size="100%" shape="circle" /></div>
      <div className="bubble b1">What should I learn first?</div>
      <div className="bubble b2">Coffee next week?</div>
    </div>
  )
}
