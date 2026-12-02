import type { Net } from '../data/types'

/**
 * IC package drawn in SVG: dark body, pins on two sides, pin-1 mark in the net colour,
 * refdes etched on the body. Pure decoration around real text, so aria-hidden.
 */
export function Chip({
  code,
  net,
  size = 96,
  pins = 5,
  lit = true,
}: {
  code: string
  net?: Net
  size?: number
  pins?: number
  lit?: boolean
}) {
  const W = 100
  const bodyX = 18
  const bodyW = W - bodyX * 2
  const step = bodyW / (pins + 1)
  const color = net ? `var(--net-${net})` : 'var(--gold)'
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden className="chip-svg">
      {/* pins */}
      {Array.from({ length: pins }, (_, i) => {
        const p = bodyX + step * (i + 1)
        return (
          <g key={i} fill="var(--pin)">
            <rect x={p - 3} y={4} width={6} height={16} rx={1} />
            <rect x={p - 3} y={80} width={6} height={16} rx={1} />
          </g>
        )
      })}
      {/* body */}
      <rect x={bodyX} y={14} width={bodyW} height={72} rx={5} fill="var(--package)" />
      <rect x={bodyX + 3} y={17} width={bodyW - 6} height={66} rx={3} fill="var(--package-2)" />
      {/* pin 1 mark */}
      <circle cx={bodyX + 11} cy={26} r={4.5} fill={lit ? color : 'var(--ink-3)'} style={{ transition: 'fill .5s' }} />
      <text
        x={50}
        y={58}
        textAnchor="middle"
        fontFamily="Martian Mono, monospace"
        fontWeight={600}
        fontSize={code.length > 2 ? 15 : 18}
        fill="#e9ede7"
        letterSpacing="0.04em"
        direction="ltr"
      >
        {code}
      </text>
    </svg>
  )
}

/** Gold ENIG pad with drill hole; lit pads glow in the net colour. */
export function PadDot({ net, lit, size = 26 }: { net: Net; lit: boolean; size?: number }) {
  return (
    <span
      className={`pad-dot ${lit ? 'is-lit' : ''}`}
      style={{ width: size, height: size, ['--net' as string]: `var(--net-${net})` }}
      aria-hidden
    />
  )
}
