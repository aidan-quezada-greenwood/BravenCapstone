import type { PortraitSpec } from '../data/types'

type Props = {
  spec: PortraitSpec
  size?: number | string
  shape?: 'circle' | 'arch' | 'square' | 'none'
  title?: string
  className?: string
}

/** Flat, faceless illustrated portrait. Same spec renders the same person everywhere. */
export function Portrait({ spec, size = 96, shape = 'circle', title, className }: Props) {
  const id = `clip-${shape}-${spec.bg.slice(1)}-${spec.top.slice(1)}-${spec.hair}`
  const clip =
    shape === 'circle' ? <circle cx="100" cy="100" r="100" /> :
    shape === 'arch' ? <path d="M0 200 V100 A100 100 0 0 1 200 100 V200 Z" /> :
    <rect width="200" height="200" rx={shape === 'square' ? 6 : 0} />
  return (
    <svg
      viewBox="0 0 200 200"
      width={size}
      height={size}
      className={className}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <defs>
        <clipPath id={id}>{clip}</clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        <rect width="200" height="200" fill={spec.bg} />
        <BackHair spec={spec} />
        {/* torso */}
        <path d="M22 210 C24 156 56 136 100 136 C144 136 176 156 178 210 Z" fill={spec.top} />
        <path d="M84 136 Q100 156 116 136 Z" fill={spec.skin} opacity="0.9" />
        {/* neck */}
        <path d="M88 104 H112 V140 Q100 148 88 140 Z" fill={spec.skin} />
        <path d="M88 118 Q100 128 112 118 V104 H88 Z" fill="#000" opacity="0.12" />
        {spec.hair !== 'hijab' && <ellipse cx="100" cy="84" rx="30" ry="36" fill={spec.skin} />}
        {spec.hair === 'hijab' && (
          <>
            <path d="M52 92 C52 48 148 48 148 92 C148 130 132 150 100 152 C68 150 52 130 52 92 Z" fill={spec.hairColor} />
            <path d="M40 200 C44 150 70 136 100 138 C130 136 156 150 160 200 Z" fill={spec.hairColor} />
            <ellipse cx="100" cy="90" rx="25" ry="31" fill={spec.skin} />
          </>
        )}
        <FrontHair spec={spec} />
        {spec.earrings && (
          <>
            <circle cx="70" cy="102" r="5" fill="none" stroke="#E2B04A" strokeWidth="3" />
            <circle cx="130" cy="102" r="5" fill="none" stroke="#E2B04A" strokeWidth="3" />
          </>
        )}
        {spec.glasses && (
          <g fill="none" stroke="#14284A" strokeWidth="3">
            <circle cx="88" cy="86" r="9" />
            <circle cx="112" cy="86" r="9" />
            <path d="M97 86 H103" />
          </g>
        )}
      </g>
    </svg>
  )
}

function BackHair({ spec }: { spec: PortraitSpec }) {
  const c = spec.hairColor
  switch (spec.hair) {
    case 'curly': {
      const pts = [
        [62, 60, 22], [80, 42, 22], [102, 36, 24], [124, 44, 22], [140, 62, 22], [146, 86, 20], [142, 110, 20],
        [132, 128, 18], [58, 86, 20], [58, 110, 20], [66, 128, 18], [100, 60, 30],
      ]
      return <g fill={c}>{pts.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} />)}</g>
    }
    case 'bob':
      return <path d="M62 84 C60 44 140 44 138 84 L142 124 Q100 132 58 124 Z" fill={c} />
    case 'long':
      return <path d="M64 80 C62 40 138 40 136 80 L146 170 Q100 184 54 170 Z" fill={c} />
    case 'locs':
      return (
        <g fill={c}>
          {[62, 72, 82, 118, 128, 138].map((x, i) => (
            <rect key={i} x={x - 5} y={60} width="10" height={96 + (i % 3) * 10} rx="5" />
          ))}
          <ellipse cx="100" cy="62" rx="38" ry="26" />
        </g>
      )
    default:
      return null
  }
}

function FrontHair({ spec }: { spec: PortraitSpec }) {
  const c = spec.hairColor
  switch (spec.hair) {
    case 'curly':
      return (
        <g fill={c}>
          {[[74, 58, 13], [88, 50, 14], [104, 48, 14], [119, 54, 13], [129, 66, 11], [70, 70, 10]].map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} />
          ))}
        </g>
      )
    case 'bob':
      return <path d="M70 76 C72 50 128 48 132 76 C116 64 96 62 70 76 Z" fill={c} />
    case 'short':
      return <path d="M69 80 C66 44 134 42 131 80 C128 64 116 58 100 58 C84 58 72 64 69 80 Z" fill={c} />
    case 'buzz':
      return <path d="M70 78 C70 48 130 48 130 78 C122 64 78 64 70 78 Z" fill={c} opacity="0.85" />
    case 'bun':
      return (
        <g fill={c}>
          <circle cx="100" cy="42" r="15" />
          <path d="M70 80 C68 48 132 48 130 80 C120 62 80 62 70 80 Z" />
        </g>
      )
    case 'long':
      return <path d="M70 80 C70 50 132 46 132 82 C120 60 92 58 70 80 Z" fill={c} />
    case 'locs':
      return <path d="M70 76 C72 50 128 50 130 76 C116 64 84 64 70 76 Z" fill={c} />
    case 'wavy':
      return <path d="M68 82 C64 46 136 44 132 82 C128 72 122 66 114 70 C108 62 98 62 92 68 C84 62 74 70 68 82 Z" fill={c} />
    default:
      return null
  }
}
