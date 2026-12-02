import type { CSSProperties, KeyboardEvent } from 'react'
import { LEVEL, NETLIST, type Bit, type GateId, type GateType, type InputId, type NetId, type Values } from './circuit'

/*
 * Clean redraw of the Logisim circuit on the board: copper wires, gold input pads,
 * Logisim gate outlines. Layout mirrors the original screenshot (inputs left, output right).
 * viewBox units; wires are hand routed and the gate bodies cover their input overshoot.
 */

export const VIEW = { x: 0, y: 12, w: 900, h: 452 }

type Box = { x: number; y: number; w: number; h: number }
type GateGeo = {
  type: GateType
  /** NOT: x is the triangle's back, y its centre line. Others: body box. */
  box: Box
  out: [number, number]
  tag?: [number, number]
  des: [number, number]
}

const GEO: Record<GateId, GateGeo> = {
  U1: { type: 'NOT', box: { x: 210, y: 60, w: 36, h: 32 }, out: [258, 60], tag: [263, 28], des: [228, 36] },
  U2: { type: 'NOT', box: { x: 210, y: 120, w: 36, h: 32 }, out: [258, 120], tag: [263, 88], des: [228, 96] },
  U3: { type: 'NOT', box: { x: 250, y: 390, w: 36, h: 32 }, out: [298, 390], tag: [303, 358], des: [268, 366] },
  U4: { type: 'NOR', box: { x: 330, y: 210, w: 90, h: 80 }, out: [432, 250], tag: [437, 218], des: [372, 200] },
  U5: { type: 'AND', box: { x: 330, y: 40, w: 95, h: 100 }, out: [425, 90], tag: [430, 58], des: [372, 30] },
  U6: { type: 'OR', box: { x: 360, y: 370, w: 90, h: 80 }, out: [450, 410], tag: [455, 378], des: [402, 360] },
  U7: { type: 'NOR', box: { x: 520, y: 130, w: 90, h: 80 }, out: [622, 170], tag: [627, 138], des: [562, 120] },
  U8: { type: 'AND', box: { x: 730, y: 240, w: 80, h: 80 }, out: [810, 280], des: [766, 230] },
}

const PINS: Record<InputId, number> = { A: 60, B: 120, C: 270 }
const PIN_X = 43
const PIN_S = 38
const JUNCTIONS: [number, number][] = [
  [140, 60],
  [170, 120],
  [200, 270],
]
const HOP = 'H133 A7 7 0 0 1 147'
/* Every path starts at the net's source so a pulse leaves from the driver. */
const WIRES: Record<NetId, string[]> = {
  A: ['M81 60 H210', 'M81 60 H140 V430 H372'],
  B: [`M81 120 ${HOP} 120 H210`, `M81 120 ${HOP} 120 H170 V230 H342`],
  C: [`M81 270 ${HOP} 270 H342`, `M81 270 ${HOP} 270 H200 V390 H250`],
  U1: ['M258 60 H330'],
  U2: ['M258 120 H330'],
  U3: ['M298 390 H372'],
  U4: ['M432 250 H470 V190 H532'],
  U5: ['M425 90 H470 V150 H532'],
  U6: ['M450 410 H690 V300 H730'],
  U7: ['M622 170 H660 V260 H730'],
  U8: ['M810 280 H842'],
}
const OUT_PAD: [number, number] = [860, 280]

/** Length of the simple M/H/V/A paths above (arcs here are semicircles). */
function pathLength(d: string): number {
  const tok = d.match(/[MHVA]|-?\d+(\.\d+)?/g) ?? []
  let x = 0
  let y = 0
  let len = 0
  for (let i = 0; i < tok.length; ) {
    const c = tok[i++]
    if (c === 'M') {
      x = +tok[i++]
      y = +tok[i++]
    } else if (c === 'H') {
      const nx = +tok[i++]
      len += Math.abs(nx - x)
      x = nx
    } else if (c === 'V') {
      const ny = +tok[i++]
      len += Math.abs(ny - y)
      y = ny
    } else if (c === 'A') {
      const r = +tok[i++]
      i += 4
      x = +tok[i++]
      y = +tok[i++]
      len += Math.PI * r
    }
  }
  return len
}
const LENGTHS: Record<string, number> = {}
for (const ds of Object.values(WIRES)) for (const d of ds) LENGTHS[d] = pathLength(d)

function bodyPath(type: GateType, b: Box): string {
  if (type === 'NOT') return `M${b.x} ${b.y - b.h / 2} L${b.x} ${b.y + b.h / 2} L${b.x + b.w} ${b.y} Z`
  if (type === 'AND') {
    const r = b.h / 2
    const flat = b.x + b.w - r
    return `M${b.x} ${b.y} H${flat} A${r} ${r} 0 0 1 ${flat} ${b.y + b.h} H${b.x} Z`
  }
  const { x, y, w, h } = b
  return `M${x} ${y} Q${x + 0.55 * w} ${y} ${x + w} ${y + h / 2} Q${x + 0.55 * w} ${y + h} ${x} ${y + h} Q${x + 0.28 * w} ${y + h / 2} ${x} ${y} Z`
}
const hasBubble = (t: GateType) => t === 'NOT' || t === 'NOR'
function bubbleCentre(g: GateGeo): [number, number] {
  const { box: b, type } = g
  return type === 'NOT' ? [b.x + b.w + 6, b.y] : [b.x + b.w + 6, b.y + b.h / 2]
}
function typeLabelPos(g: GateGeo): [number, number] {
  const b = g.box
  return g.type === 'AND' ? [b.x + b.w * 0.44, b.y + b.h / 2 + 5] : [b.x + b.w * 0.45, b.y + b.h / 2 + 5]
}

type Props = {
  values: Values
  isRevealed: (n: NetId) => boolean
  active?: GateId | null
  onToggle?: (id: InputId) => void
  /** pulses along wires on change */
  pulses?: boolean
  /** delay each net by its logic level (input change ripples through) */
  ripple?: boolean
  label: string
  pinLabel?: (id: InputId, v: Bit) => string
}

export function Schematic({ values, isRevealed, active = null, onToggle, pulses = false, ripple = false, label, pinLabel }: Props) {
  const delay = (n: NetId) => (ripple ? LEVEL[n] * 0.22 : 0)
  const nets = Object.keys(WIRES) as NetId[]

  const pinKey = (id: InputId) => (e: KeyboardEvent<SVGGElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      e.stopPropagation()
      onToggle?.(id)
    }
  }

  return (
    <svg
      className="lg-svg"
      viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`}
      role="group"
      aria-label={label}
      direction="ltr"
    >
      {/* wires: glow under lit nets, then the trace itself */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {nets.map((n) => {
          const rev = isRevealed(n)
          const st = rev ? (values[n] ? 'is-hi' : 'is-lo') : 'is-idle'
          const style = { transitionDelay: `${delay(n)}s` }
          return (
            <g key={n} className={`lg-net ${st}`} style={style}>
              {WIRES[n].map((d) => (
                <path key={`g${d}`} d={d} className="lg-wire-glow" style={style} />
              ))}
              {WIRES[n].map((d) => (
                <path key={d} d={d} className="lg-wire" style={style} />
              ))}
            </g>
          )
        })}
        {pulses &&
          nets.map((n) => {
            if (!isRevealed(n)) return null
            const v = values[n]
            return WIRES[n].map((d, i) => {
              const len = LENGTHS[d]
              return (
                <path
                  key={`${n}-${i}-${v}`}
                  d={d}
                  className={`lg-pulse ${v ? 'is-hi' : 'is-lo'}`}
                  style={
                    {
                      '--lg-len': `${len}px`,
                      strokeDasharray: `22 ${len + 60}`,
                      animationDuration: `${0.35 + len / 900}s`,
                      animationDelay: `${delay(n)}s`,
                    } as CSSProperties
                  }
                />
              )
            })
          })}
      </g>

      {JUNCTIONS.map(([x, y], i) => {
        const n = INPUTS_BY_JUNCTION[i]
        return <circle key={i} cx={x} cy={y} r={5.5} className={`lg-junction ${values[n] ? 'is-hi' : 'is-lo'}`} />
      })}

      {/* gates */}
      {NETLIST.map((g) => {
        const geo = GEO[g.id]
        const isActive = active === g.id
        const rev = isRevealed(g.id)
        const d = bodyPath(geo.type, geo.box)
        const [bx, by] = bubbleCentre(geo)
        const [lx, ly] = typeLabelPos(geo)
        return (
          <g key={g.id} className={`lg-gate${isActive ? ' is-active' : ''}${rev ? ' is-done' : ''}`}>
            <path d={d} className="lg-gate-halo" />
            {hasBubble(geo.type) && <circle cx={bx} cy={by} r={6} className="lg-gate-halo" />}
            <path d={d} className="lg-gate-body" />
            {hasBubble(geo.type) && <circle cx={bx} cy={by} r={6} className="lg-gate-body" />}
            {geo.type !== 'NOT' && (
              <text x={lx} y={ly} className="lg-gate-type" textAnchor="middle">
                {geo.type}
              </text>
            )}
            <text x={geo.des[0]} y={geo.des[1]} className="lg-des" textAnchor="middle">
              {g.id}
            </text>
            {geo.tag && rev && (
              <g className={`lg-tag ${values[g.id] ? 'is-hi' : 'is-lo'}`} transform={`translate(${geo.tag[0]} ${geo.tag[1]})`}>
                <rect width={22} height={22} rx={5} />
                <text x={11} y={16} textAnchor="middle">
                  {values[g.id]}
                </text>
              </g>
            )}
          </g>
        )
      })}

      {/* input pads */}
      {(Object.keys(PINS) as InputId[]).map((id) => {
        const y = PINS[id]
        const v = values[id]
        const interactive = !!onToggle
        return (
          <g
            key={id}
            className={`lg-pin ${v ? 'is-hi' : 'is-lo'}${interactive ? ' is-live' : ''}`}
            {...(interactive
              ? {
                  role: 'button',
                  tabIndex: 0,
                  'aria-label': pinLabel?.(id, v) ?? `${id} = ${v}`,
                  'aria-pressed': v === 1,
                  onClick: () => onToggle?.(id),
                  onKeyDown: pinKey(id),
                }
              : {})}
          >
            <text x={20} y={y + 8} className="lg-letter" textAnchor="middle">
              {id}
            </text>
            <rect x={PIN_X - 5} y={y - PIN_S / 2 - 5} width={PIN_S + 10} height={PIN_S + 10} rx={10} className="lg-pin-ring" />
            <rect x={PIN_X} y={y - PIN_S / 2} width={PIN_S} height={PIN_S} rx={7} className="lg-pin-pad" />
            <text x={PIN_X + PIN_S / 2} y={y + 7.5} className="lg-pin-val" textAnchor="middle">
              {v}
            </text>
          </g>
        )
      })}

      {/* output probe pad */}
      {(() => {
        const rev = isRevealed('U8')
        const v = values.U8
        return (
          <g className={`lg-out ${rev ? (v ? 'is-hi' : 'is-lo') : 'is-idle'}`} style={{ transitionDelay: `${delay('U8')}s` }}>
            <text x={OUT_PAD[0]} y={OUT_PAD[1] - 30} className="lg-letter" textAnchor="middle">
              F
            </text>
            <circle cx={OUT_PAD[0]} cy={OUT_PAD[1]} r={18} className="lg-out-pad" />
            <text x={OUT_PAD[0]} y={OUT_PAD[1] + 6.5} className="lg-pin-val" textAnchor="middle">
              {rev ? v : '?'}
            </text>
          </g>
        )
      })()}
    </svg>
  )
}

const INPUTS_BY_JUNCTION: InputId[] = ['A', 'B', 'C']
