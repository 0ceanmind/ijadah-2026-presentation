import { useLayoutEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import type { Net } from '../data/types'
import { useDeck } from '../deck/DeckContext'
import { pad2, useLang, type L } from '../i18n'
import { PadDot } from './Chip'
import { IconProbe } from './Icons'

const BUS_X = 34
const PAD_X = 92
const JOG = 22

/**
 * The goal's net: a copper bus running from the chip down past every achievement pad.
 * `lit` pads (1..lit) are reached by current; the newest one receives a travelling pulse.
 */
export function GoalNet({
  net,
  items,
  lit,
  evidence,
  dense,
}: {
  net: Net
  items: L[]
  lit: number
  evidence: Record<number, string>
  dense?: boolean
}) {
  const { t, dir } = useLang()
  const { go, reducedMotion } = useDeck()
  const wrapRef = useRef<HTMLDivElement>(null)
  const padRefs = useRef<(HTMLSpanElement | null)[]>([])
  const [ys, setYs] = useState<number[]>([])
  const [h, setH] = useState(0)

  useLayoutEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const measure = () => {
      const box = el.getBoundingClientRect()
      const scale = box.height / el.offsetHeight || 1
      setH(el.offsetHeight)
      setYs(
        padRefs.current.map((p) => {
          if (!p) return 0
          const r = p.getBoundingClientRect()
          return (r.top + r.height / 2 - box.top) / scale
        }),
      )
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [items.length])

  const color = `var(--net-${net})`
  const busEnd = ys.length ? ys[ys.length - 1] - JOG : 0
  const litEnd = lit > 0 && ys[lit - 1] ? ys[lit - 1] - JOG : 0
  const prevEnd = lit > 1 && ys[lit - 2] ? ys[lit - 2] - JOG : 0
  const dur = reducedMotion ? 0 : 0.75

  const branch = (y: number) => `M${BUS_X},${y - JOG} L${BUS_X + JOG},${y} H${PAD_X - 13}`

  return (
    <div className={`goal-net ${dense ? 'is-dense' : ''}`} ref={wrapRef} style={{ ['--net' as string]: color }}>
      <svg className="goal-net-svg" width={130} height={h} viewBox={`0 0 130 ${h}`} aria-hidden>
        {/* unlit copper: bus and every branch */}
        <path d={`M${BUS_X},-30 V${busEnd}`} className="trace" />
        {ys.map((y, i) => (
          <path key={i} d={branch(y)} className="trace" />
        ))}
        {/* lit current */}
        <motion.line
          x1={BUS_X}
          x2={BUS_X}
          y1={-30}
          initial={false}
          animate={{ y2: litEnd || -30, opacity: lit > 0 ? 1 : 0 }}
          transition={{ duration: dur, ease: [0.16, 1, 0.3, 1] }}
          className="trace-lit"
        />
        {ys.map((y, i) =>
          i < lit ? (
            <motion.path
              key={`l${i}`}
              d={branch(y)}
              className="trace-lit"
              initial={{ pathLength: i === lit - 1 ? 0 : 1 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: reducedMotion ? 0 : 0.35, delay: i === lit - 1 ? dur * 0.85 : 0, ease: 'easeOut' }}
            />
          ) : null,
        )}
        {/* the pulse travelling to the newest pad */}
        {lit > 0 && litEnd > 0 && !reducedMotion && (
          <motion.circle
            key={`pulse-${lit}`}
            r={7}
            cx={BUS_X}
            className="pulse"
            initial={{ cy: prevEnd || -30, opacity: 1 }}
            animate={{ cy: litEnd, opacity: [1, 1, 0] }}
            transition={{ duration: dur + 0.25, ease: [0.16, 1, 0.3, 1], opacity: { times: [0, 0.75, 1], duration: dur + 0.25 } }}
          />
        )}
      </svg>

      <ol className="net-items">
        {items.map((it, i) => {
          const n = i + 1
          const on = n <= lit
          const ev = evidence[n]
          return (
            <li key={i} className={`net-item ${on ? 'is-on' : ''}`}>
              <span className="net-pad" ref={(el) => void (padRefs.current[i] = el)}>
                <PadDot net={net} lit={on} />
              </span>
              <span className="net-num mono">{pad2(n)}</span>
              <motion.p
                className="net-text"
                initial={false}
                animate={{ opacity: on ? 1 : 0, x: on ? 0 : dir === 'rtl' ? 14 : -14, filter: on ? 'blur(0px)' : 'blur(3px)' }}
                transition={{ duration: reducedMotion ? 0 : 0.5, delay: on && n === lit ? dur * 0.7 : 0, ease: [0.16, 1, 0.3, 1] }}
                aria-hidden={!on}
              >
                {t(it)}
              </motion.p>
              {ev ? (
                <motion.button
                  className="tp-link"
                  onClick={() => go(ev)}
                  initial={false}
                  animate={{ opacity: on ? 1 : 0 }}
                  transition={{ duration: 0.4, delay: on && n === lit ? dur : 0 }}
                  tabIndex={on ? 0 : -1}
                  aria-label={t({ ar: `عرض شاهد الإنجاز ${n}`, en: `Show evidence for achievement ${n}` })}
                >
                  <IconProbe size={18} />
                  <span>{t({ ar: 'الشاهد', en: 'Evidence' })}</span>
                </motion.button>
              ) : (
                <span />
              )}
            </li>
          )
        })}
      </ol>
    </div>
  )
}
