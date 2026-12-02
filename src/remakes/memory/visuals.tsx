import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { useLang } from '../../i18n'
import { flow } from './data'
import { BITS, Bus, Chip, Cylinder, Dimm, EASE, useInterval, useReveal, useWidth } from './parts'

/* ---------- Slide 2: a memory block that splits into cells holding bits ---------- */
export function MemBlock({ step }: { step: number }) {
  const bits = step >= 3
  const split = step >= 4
  return (
    <div className="mm-block-wrap">
      <div className={`mm-block ${bits ? 'has-bits' : ''} ${split ? 'is-split' : ''}`} aria-hidden>
        {BITS.slice(0, 32).map((b, i) => (
          <span key={i} className="mm-cell" style={{ transitionDelay: bits && !split ? `${i * 18}ms` : '0ms' }}>
            {b}
          </span>
        ))}
      </div>
    </div>
  )
}

/* ---------- Slide 3: CPU and memory exchanging binary values both ways ---------- */
export function BinaryExchange({ step }: { step: number }) {
  const d = flow(3)
  const lines = d.edges[0].label_lines ?? []
  const [ref, w] = useWidth<HTMLDivElement>()
  const vertical = w > 0 && w < 520
  return (
    <div ref={ref} className={`mm-xchg ${vertical ? 'is-v' : ''}`}>
      <Chip w={128} h={104} inside={<span className="mm-chip-text">{d.nodes[0].label}</span>} pins={6} />
      <Bus on={step >= 1} both={step >= 2} dur={3.2} kind="bits" texts={lines} vertical={vertical} />
      <Dimm w={180} label={d.nodes[1].label} />
    </div>
  )
}

/* ---------- Slide 4: CPU to cache to main memory to disk, with packet speeds per link ---------- */
const LINK = [
  { kind: 'word' as const, dur: 1.1 },
  { kind: 'block' as const, dur: 2.6 },
  { kind: 'page' as const, dur: 5.2 },
]

export function TransferChain({ step }: { step: number }) {
  const d = flow(4)
  const rv = useReveal()
  const [ref, w] = useWidth<HTMLDivElement>()
  const vertical = w > 0 && w < 900
  const nodes = [
    <Chip key="cpu" w={118} h={96} pins={6} inside={<span className="mm-chip-text">{d.nodes[0].label}</span>} />,
    <Chip key="cache" w={104} h={78} pins={5} label={d.nodes[1].label} />,
    <Dimm key="main" w={150} label={d.nodes[2].label} chips={4} />,
    <Cylinder key="disk" w={112} label={d.nodes[3].label} />,
  ]
  return (
    <div ref={ref} className={`mm-chain ${vertical ? 'is-v' : ''}`}>
      {nodes.map((n, i) => (
        <div key={i} className="mm-chain-seg" data-cur={step === i ? '' : undefined}>
          {i > 0 && (
            <motion.div className="mm-chain-link" {...rv(step >= i, 0.05)}>
              <Bus
                on={step >= i}
                both
                dur={LINK[i - 1].dur}
                kind={LINK[i - 1].kind}
                vertical={vertical}
                top={d.edges[i - 1].transfer}
                bottom={<span className="mm-speed">{d.edges[i - 1].speed}</span>}
              />
            </motion.div>
          )}
          <motion.div className="mm-chain-node" {...rv(step >= i, 0.25)}>
            {n}
          </motion.div>
        </div>
      ))}
    </div>
  )
}

/* ---------- Slide 5: the four access methods named in the last bullet ---------- */
export function AccessMethods({ shown }: { shown: boolean }) {
  const rv = useReveal()
  const names = ['DMA', 'Associate Access Method', 'Sequential Access Method', 'Random Access Method']
  return (
    <motion.div className="mm-access" {...rv(shown)}>
      <span className="mm-access-trace" aria-hidden />
      {names.map((n, i) => (
        <motion.div key={n} className="mm-access-item" {...rv(shown, 0.12 + i * 0.12, 6)}>
          <span className="mm-access-pad" aria-hidden />
          <span>{n}</span>
        </motion.div>
      ))}
    </motion.div>
  )
}

/* ---------- Slide 6: temporary (RAM) vs permanent (USB flash) storage ---------- */
export function StorageDuo() {
  const rv = useReveal()
  return (
    <div className="mm-duo">
      <motion.figure className="mm-duo-item" {...rv(true, 0.2)}>
        <svg viewBox="0 0 300 96" className="mm-ram-stick" aria-hidden>
          <rect x="2" y="2" width="296" height="84" rx="5" className="pcb" />
          {Array.from({ length: 6 }, (_, i) => (
            <rect key={i} x={16 + i * 46} y="12" width="36" height="40" rx="2" className="pkg" />
          ))}
          {Array.from({ length: 38 }, (_, i) => (i === 15 ? null : <rect key={i} x={14 + i * 7.3} y="68" width="4.5" height="14" rx="1" className="finger" />))}
        </svg>
        <figcaption>Temporary Storage</figcaption>
      </motion.figure>
      <motion.figure className="mm-duo-item" {...rv(true, 0.4)}>
        <svg viewBox="0 0 240 96" className="mm-usb" aria-hidden>
          <rect x="4" y="22" width="150" height="56" rx="12" className="body" />
          <rect x="154" y="30" width="70" height="40" rx="3" className="plug" />
          <rect x="176" y="40" width="12" height="8" rx="1" className="hole" />
          <rect x="198" y="40" width="12" height="8" rx="1" className="hole" />
          <circle cx="28" cy="50" r="7" className="ring" />
        </svg>
        <figcaption>Permanent Storage</figcaption>
      </motion.figure>
    </div>
  )
}

/* ---------- Slide 7: three memory types as three packages on one bus ---------- */
export function TypeChips({ names, step }: { names: string[]; step: number }) {
  const rv = useReveal()
  return (
    <div className="mm-types">
      <motion.span className="mm-types-bus" aria-hidden initial={false} animate={{ scaleX: step >= 1 ? 1 : 0 }} transition={{ duration: 0.7, ease: EASE }} />
      {names.map((n, i) => (
        <motion.div key={n} className={`mm-types-item ${step === i + 1 ? 'is-cur' : ''}`} data-cur={step === i + 1 ? '' : undefined} {...rv(step >= i + 1, 0.1)}>
          <span className="mm-types-stub" aria-hidden />
          <Chip w={250} h={108} pins={7} inside={<span className="mm-chip-text is-sm">{n}</span>} />
        </motion.div>
      ))}
    </div>
  )
}

/* ---------- Slides 9 and 10: cells with a power switch (RAM loses data, ROM keeps it) ---------- */
export function PowerCells({ name, volatile, step, offAt }: { name: string; volatile: boolean; step: number; offAt: number }) {
  const { t, dir } = useLang()
  const reduce = useReducedMotion()
  const [power, setPower] = useState(true)
  const [gen, setGen] = useState(0)
  useEffect(() => {
    setPower(step !== offAt)
  }, [step, offAt])
  useEffect(() => {
    if (power) setGen((g) => g + 1)
  }, [power])
  const empty = volatile && !power
  return (
    <div className="mm-power">
      <div className={`mm-module ${power ? 'is-on' : 'is-off'}`}>
        <div className="mm-module-head">
          <span className="mm-module-name">{name}</span>
          <span className={`mm-led ${power ? 'is-on' : ''}`} aria-hidden />
        </div>
        <div className="mm-module-grid" aria-hidden>
          {BITS.slice(0, 32).map((b, i) => (
            <span key={`${gen}-${i}`} className="mm-bit">
              <motion.span
                initial={volatile && !reduce && gen > 1 ? { opacity: 0 } : false}
                animate={{ opacity: empty ? 0 : 1 }}
                transition={reduce ? { duration: 0 } : { duration: empty ? 0.25 : 0.3, delay: empty ? (i % 8) * 0.02 : i * 0.025 }}
              >
                {b}
              </motion.span>
            </span>
          ))}
        </div>
      </div>
      <button className={`mm-switch ${power ? 'is-on' : ''}`} onClick={() => setPower((p) => !p)} aria-pressed={power} dir={dir}>
        <span className="mm-switch-track" aria-hidden>
          <span className="mm-switch-knob" />
        </span>
        <span>
          {t({ ar: 'التغذية', en: 'Power' })}: <b>{power ? t({ ar: 'تشغيل', en: 'On' }) : t({ ar: 'إيقاف', en: 'Off' })}</b>
        </span>
      </button>
    </div>
  )
}

/* ---------- Slide 13: magnetised domains storing 0 and 1, a head rewriting them ---------- */
const DOM_A = [1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0, 1]
const DOM_B = [0, 0, 1, 0, 1, 0, 1, 1, 0, 1, 1, 0]
export function MagneticTrack({ step }: { step: number }) {
  const reduce = useReducedMotion()
  const magnet = step >= 1
  const write = step >= 3
  const sweep = 2.6
  const [vals, setVals] = useState<number[]>(DOM_A)
  useEffect(() => {
    if (!write) {
      setVals(DOM_A)
      return
    }
    if (reduce) {
      setVals(DOM_B)
      return
    }
    const ids = DOM_B.map((b, i) =>
      setTimeout(() => setVals((v) => v.map((x, k) => (k === i ? b : x))), ((i + 0.5) * sweep * 1000) / DOM_A.length),
    )
    return () => ids.forEach(clearTimeout)
  }, [write, reduce])
  return (
    <div className="mm-mag">
      <div className="mm-mag-rail">
        <motion.div
          className="mm-mag-head"
          initial={false}
          animate={{ left: write ? 'calc(100% - 40px)' : '0%', opacity: write ? 1 : 0 }}
          transition={reduce ? { duration: 0 } : { left: { duration: sweep, ease: 'linear' }, opacity: { duration: 0.3 } }}
          aria-hidden
        />
      </div>
      <div className="mm-mag-track" aria-hidden>
        {vals.map((b, i) => (
          <div key={i} className={`mm-dom ${magnet ? (b ? 'is-1' : 'is-0') : ''}`}>
            <motion.svg
              viewBox="0 0 40 16"
              className="mm-dom-arrow"
              initial={false}
              animate={{ rotate: b ? 0 : 180, opacity: magnet ? 1 : 0 }}
              transition={reduce ? { duration: 0 } : { duration: 0.35, ease: EASE }}
            >
              <path d="M6 8 H32 M26 3 L33 8 L26 13" />
            </motion.svg>
            <span className="mm-dom-bit">{magnet ? b : ''}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ---------- Slide 14: rotating reflective disc read by a laser ---------- */
export function OpticalDisc({ step }: { step: number }) {
  const reduce = useReducedMotion()
  const spin = step >= 2 && !reduce
  const laser = step >= 3
  return (
    <div className="mm-disc-wrap">
      <svg viewBox="0 0 360 330" className="mm-disc" aria-hidden>
        <motion.g
          animate={spin ? { rotate: 360 } : { rotate: 0 }}
          transition={spin ? { duration: 7, ease: 'linear', repeat: Infinity } : { duration: 0 }}
        >
          <circle cx="180" cy="150" r="140" className="plate" />
          {[124, 108, 92, 76].map((r) => (
            <circle key={r} cx="180" cy="150" r={r} className="ring" />
          ))}
          <circle cx="180" cy="150" r="116" className="pits" />
          <circle cx="180" cy="150" r="100" className="pits is-b" />
          <circle cx="180" cy="150" r="84" className="pits" />
          <circle cx="180" cy="150" r="34" className="hub" />
          <circle cx="180" cy="150" r="12" className="hole" />
        </motion.g>
        <motion.g initial={false} animate={{ opacity: laser ? 1 : 0 }} transition={{ duration: 0.4 }}>
          <path d="M180 318 L180 266" className="beam" />
          <path d="M188 266 L198 316" className="beam is-ref" />
          <rect x="160" y="300" width="48" height="26" rx="4" className="laser" />
          <circle cx="180" cy="266" r="6" className="spot" />
        </motion.g>
      </svg>
    </div>
  )
}

/* ---------- Slide 15: ROM written once vs flash erased and rewritten ---------- */
const FL_A = '10110010'.split('')
const FL_B = '01101101'.split('')
export function FlashCompare({ step }: { step: number }) {
  const reduce = useReducedMotion()
  const compare = step >= 2
  const [phase, setPhase] = useState(0) // 0 data A, 1 erased, 2 data B, 3 erased
  useInterval(() => setPhase((p) => (p + 1) % 4), compare && !reduce ? 1300 : null)
  useEffect(() => {
    if (!compare) setPhase(0)
  }, [compare])
  const flashBits = phase === 1 || phase === 3 ? null : phase === 0 ? FL_A : FL_B
  return (
    <div className="mm-flash">
      <motion.div className="mm-flash-row" initial={false} animate={{ opacity: compare ? 1 : 0.0, height: compare ? 'auto' : 0 }} transition={reduce ? { duration: 0 } : { duration: 0.45, ease: EASE }}>
        <span className="mm-flash-name">ROM</span>
        <div className="mm-flash-cells is-rom" aria-hidden>
          {FL_A.map((b, i) => (
            <span key={i} className="mm-bit">
              {b}
            </span>
          ))}
        </div>
        <svg viewBox="0 0 24 24" className="mm-lock" aria-hidden>
          <rect x="5" y="11" width="14" height="9" rx="1.5" />
          <path d="M8 11V8a4 4 0 018 0v3" />
        </svg>
      </motion.div>
      <div className="mm-flash-row">
        <span className="mm-flash-name">Flash Memory</span>
        <div className={`mm-flash-cells ${flashBits ? '' : 'is-erased'}`} aria-hidden>
          {FL_A.map((_, i) => (
            <span key={i} className="mm-bit">
              <motion.span initial={false} animate={{ opacity: flashBits ? 1 : 0 }} transition={reduce ? { duration: 0 } : { duration: 0.25, delay: flashBits ? i * 0.05 : 0 }}>
                {flashBits ? flashBits[i] : FL_A[i]}
              </motion.span>
            </span>
          ))}
        </div>
        <svg viewBox="0 0 24 24" className="mm-cycle" aria-hidden style={{ opacity: compare ? 1 : 0 }}>
          <path d="M19 8a8 8 0 00-14 1M5 16a8 8 0 0014-1" />
          <path d="M19 3v5h-5M5 21v-5h5" />
        </svg>
      </div>
    </div>
  )
}
