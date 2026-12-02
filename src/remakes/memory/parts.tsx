import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import type { Item } from './data'

export const EASE = [0.16, 1, 0.3, 1] as const

/** Reveal props for an element that appears at a given step; hidden elements keep their space. */
export function useReveal() {
  const reduce = useReducedMotion()
  return (shown: boolean, delay = 0, y = 10) => ({
    initial: false as const,
    animate: { opacity: shown ? 1 : 0, y: shown ? 0 : y },
    transition: reduce ? { duration: 0 } : { duration: 0.5, ease: EASE, delay: shown ? delay : 0 },
    'aria-hidden': shown ? undefined : true,
  })
}

/** Width of an element, tracked with ResizeObserver. */
export function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [w, setW] = useState(0)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    setW(el.getBoundingClientRect().width)
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, w] as const
}

export function Heading({ text, big }: { text: string; big?: boolean }) {
  const reduce = useReducedMotion()
  return (
    <div className={`mm-head ${big ? 'is-big' : ''}`}>
      <h3>{text}</h3>
      <svg className="mm-head-trace" viewBox="0 0 240 18" aria-hidden>
        <motion.path
          d="M2 13 H150 L158 5 H218"
          initial={reduce ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.8, ease: EASE, delay: 0.15 }}
        />
        <motion.circle
          cx="224"
          cy="5"
          r="4.5"
          initial={reduce ? false : { scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.35, ease: EASE, delay: 0.85 }}
        />
      </svg>
    </div>
  )
}

/** Bullets as pads on a copper net: each reveal lights the next pad. */
export function Bullets({ list, step, from = 0, lead }: { list: Item[]; step: number; from?: number; lead?: boolean }) {
  const rv = useReveal()
  return (
    <ul className={`mm-list ${lead ? 'is-lead' : ''}`}>
      {list.map((it, k) => {
        const idx = from + k
        const shown = step >= idx
        const cur = step === idx
        const nextShown = step >= idx + 1 && k < list.length - 1
        return (
          <motion.li
            key={k}
            data-cur={cur ? '' : undefined}
            className={`mm-li ${it.sub ? 'is-sub' : ''} ${shown ? 'is-on' : ''} ${cur ? 'is-cur' : ''} ${nextShown ? 'is-link' : ''}`}
            {...rv(shown)}
          >
            <span className="mm-li-pad" aria-hidden />
            <span className="mm-li-text">{it.text}</span>
          </motion.li>
        )
      })}
    </ul>
  )
}

/** IC package with pin rows (silkscreen label below). */
export function Chip({ w, h, label, inside, pins = 5, style }: { w: number; h: number; label?: string; inside?: ReactNode; pins?: number; style?: CSSProperties }) {
  return (
    <div className="mm-node" style={style}>
      <div className="mm-chip" style={{ width: w, height: h, ['--pins' as string]: pins }}>
        <span className="mm-chip-pins is-top" aria-hidden />
        <span className="mm-chip-pins is-bot" aria-hidden />
        <span className="mm-chip-dot" aria-hidden />
        {inside}
      </div>
      {label && <div className="mm-node-label">{label}</div>}
    </div>
  )
}

/** Memory module (DIMM) drawn flat: white mask PCB, packages, gold fingers. */
export function Dimm({ w = 170, label, chips = 4 }: { w?: number; label?: string; chips?: number }) {
  const h = Math.round(w * 0.38)
  return (
    <div className="mm-node">
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="mm-dimm" aria-hidden>
        <rect x="1" y="1" width={w - 2} height={h - 2} rx="4" className="pcb" />
        {Array.from({ length: chips }, (_, i) => {
          const cw = (w - 24 - (chips - 1) * 8) / chips
          return <rect key={i} x={12 + i * (cw + 8)} y={8} width={cw} height={h * 0.46} rx="2" className="pkg" />
        })}
        {Array.from({ length: Math.floor((w - 20) / 7) }, (_, i) => {
          const x = 10 + i * 7
          if (Math.abs(x - w * 0.42) < 5) return null
          return <rect key={i} x={x} y={h - 12} width="4" height="9" rx="1" className="finger" />
        })}
      </svg>
      {label && <div className="mm-node-label">{label}</div>}
    </div>
  )
}

export function Cylinder({ label, w = 120 }: { label?: string; w?: number }) {
  const h = Math.round(w * 0.82)
  const ry = w * 0.16
  return (
    <div className="mm-node">
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="mm-cyl" aria-hidden>
        <path d={`M2 ${ry + 2} V${h - ry - 2} A${w / 2 - 2} ${ry} 0 0 0 ${w - 2} ${h - ry - 2} V${ry + 2}`} className="body" />
        <ellipse cx={w / 2} cy={ry + 2} rx={w / 2 - 2} ry={ry} className="top" />
        <path d={`M2 ${h * 0.45} A${w / 2 - 2} ${ry} 0 0 0 ${w - 2} ${h * 0.45}`} className="band" />
      </svg>
      {label && <div className="mm-node-label">{label}</div>}
    </div>
  )
}

type PacketKind = 'word' | 'block' | 'page' | 'bits'
/* Packet size along the lane and across it. */
const ALONG: Record<PacketKind, number> = { word: 16, block: 38, page: 62, bits: 66 }
const ACROSS: Record<PacketKind, number> = { word: 16, block: 16, page: 22, bits: 26 }

function Packet({ kind, text }: { kind: PacketKind; text?: string }) {
  if (kind === 'bits') return <span className="mm-pk is-bits">{text}</span>
  const n = kind === 'word' ? 1 : kind === 'block' ? 4 : 8
  return (
    <span className={`mm-pk is-${kind}`}>
      {Array.from({ length: n }, (_, i) => (
        <i key={i} />
      ))}
    </span>
  )
}

function Lane({ back, on, dur, kind, texts, vertical }: { back?: boolean; on: boolean; dur: number; kind: PacketKind; texts: (string | undefined)[]; vertical?: boolean }) {
  const reduce = useReducedMotion()
  return (
    <div className={`mm-lane ${back ? 'is-back' : ''} ${on ? 'is-on' : ''}`} style={{
        ['--pw' as string]: `${vertical && kind === 'bits' ? ACROSS.bits : ALONG[kind]}px`,
        ['--lw' as string]: `${(vertical && kind === 'bits' ? ALONG.bits : ACROSS[kind]) + 10}px`,
      }}
    >
      <span className="mm-lane-line" />
      <span className="mm-lane-head" />
      {on &&
        texts.map((tx, i) => (
          <span
            key={i}
            className={`mm-pk-track ${reduce ? '' : 'is-run'}`}
            style={{
              ['--dur' as string]: `${dur}s`,
              ['--delay' as string]: `${-(i * dur) / texts.length - (back ? dur / (2 * texts.length) : 0)}s`,
              ['--pos' as string]: String((i + 0.5) / texts.length),
            }}
          >
            <Packet kind={kind} text={tx} />
          </span>
        ))}
    </div>
  )
}

/** Two-lane bus (one lane per direction) with travelling packets. */
export function Bus({
  on,
  both,
  dur,
  kind,
  texts,
  top,
  bottom,
  vertical,
}: {
  on: boolean
  both: boolean
  dur: number
  kind: PacketKind
  texts?: string[]
  top?: ReactNode
  bottom?: ReactNode
  vertical?: boolean
}) {
  const t = texts ?? [undefined, undefined]
  return (
    <div className={`mm-bus ${vertical ? 'is-v' : ''} ${on ? 'is-on' : ''}`}>
      <div className="mm-lanes">
        <Lane on={on} dur={dur} kind={kind} texts={t} vertical={vertical} />
        <Lane back on={on && both} dur={dur} kind={kind} texts={t} vertical={vertical} />
      </div>
      {(top || bottom) && (
        <div className="mm-bus-labels">
          {top && <div className="mm-bus-top">{top}</div>}
          {bottom && <div className="mm-bus-bot">{bottom}</div>}
        </div>
      )}
    </div>
  )
}

/** A fixed pseudo-random bit pattern for memory cells. */
export const BITS = '1011001001110100110100101011100101101100'.split('')

export function useInterval(fn: () => void, ms: number | null) {
  const f = useRef(fn)
  f.current = fn
  useEffect(() => {
    if (ms === null) return
    const id = setInterval(() => f.current(), ms)
    return () => clearInterval(id)
  }, [ms])
}
