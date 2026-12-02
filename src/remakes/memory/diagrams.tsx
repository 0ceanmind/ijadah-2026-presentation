import { Fragment, useCallback, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { num, type Level, type TableData, type TNode } from './data'
import { EASE, useReveal, useWidth } from './parts'

/* ======================= Classification tree ======================= */

type Wire = { key: string; d: string; depth: number; end: [number, number] }

/**
 * Left-to-right tree (outline on narrow widths). Nodes are laid out in HTML so text stays
 * crisp at any size; copper connectors with 45 degree corners are measured and drawn in SVG.
 * `level` is the deepest depth revealed.
 */
export function Tree({ root, level, highlight, rootIsTitle, minRow = 680 }: { root: TNode; level: number; highlight?: string | null; rootIsTitle?: boolean; minRow?: number }) {
  const reduce = useReducedMotion()
  const box = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(0)
  const [wires, setWires] = useState<Wire[]>([])
  const outline = w > 0 && w < minRow

  const measure = useCallback(() => {
    const el = box.current
    if (!el) return
    const b = el.getBoundingClientRect()
    const rect = (id: string) => {
      const n = el.querySelector<HTMLElement>(`[data-tid="${id}"]`)
      if (!n) return null
      const r = n.getBoundingClientRect()
      return { l: r.left - b.left, r: r.right - b.left, t: r.top - b.top, btm: r.bottom - b.top, cy: (r.top + r.bottom) / 2 - b.top }
    }
    const out: Wire[] = []
    el.querySelectorAll<HTMLElement>('[data-parent]').forEach((n) => {
      const id = n.dataset.tid!
      const p = rect(n.dataset.parent!)
      const c = rect(id)
      if (!p || !c) return
      const depth = Number(n.dataset.depth)
      let d: string
      let end: [number, number]
      if (outline) {
        const sx = p.l + 16
        const sy = p.btm
        const ey = c.cy
        const k = Math.min(8, Math.max(0, ey - sy - 1))
        d = `M${sx} ${sy} V${ey - k} L${sx + k} ${ey} H${c.l}`
        end = [c.l, ey]
      } else {
        const sx = p.r
        const sy = p.cy
        const ey = c.cy
        const mx = p.r + 26
        const dy = ey - sy
        const k = Math.min(10, Math.abs(dy) / 2)
        const s = Math.sign(dy)
        d = Math.abs(dy) < 1 ? `M${sx} ${sy} H${c.l}` : `M${sx} ${sy} H${mx - k} L${mx} ${sy + s * k} V${ey - s * k} L${mx + k} ${ey} H${c.l}`
        end = [c.l, ey]
      }
      out.push({ key: id, d, depth, end })
    })
    setWires(out)
    setW(b.width)
  }, [outline])

  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    measure()
    const ro = new ResizeObserver(() => requestAnimationFrame(measure))
    ro.observe(el)
    document.fonts?.ready.then(() => requestAnimationFrame(measure))
    return () => ro.disconnect()
  }, [measure])

  const renderNode = (n: TNode, id: string, depth: number, parent: string | null): ReactNode => {
    const shown = depth <= level
    const hl = highlight === n.label
    return (
      <div className="mm-tree-branch" key={id}>
        <motion.div
          className={`mm-tree-node d${Math.min(depth, 3)} ${rootIsTitle && depth === 0 ? 'is-title' : ''} ${hl ? 'is-hl' : ''} ${!n.children?.length && depth > 0 ? 'is-leaf' : ''}`}
          data-tid={id}
          data-parent={parent ?? undefined}
          data-depth={depth}
          data-cur={depth === level && shown ? '' : undefined}
          initial={false}
          animate={{ opacity: shown ? 1 : 0 }}
          transition={reduce ? { duration: 0 } : { duration: 0.45, ease: EASE, delay: shown && depth > 0 ? 0.35 : 0 }}
          aria-hidden={shown ? undefined : true}
          role={rootIsTitle && depth === 0 ? 'heading' : undefined}
          aria-level={rootIsTitle && depth === 0 ? 3 : undefined}
        >
          {n.label}
        </motion.div>
        {n.children && n.children.length > 0 && (
          <div className="mm-tree-kids">{n.children.map((c, i) => renderNode(c, `${id}.${i}`, depth + 1, id))}</div>
        )}
      </div>
    )
  }

  return (
    <div ref={box} className={`mm-tree ${outline ? 'is-outline' : ''}`}>
      <svg className="mm-tree-wires" width="100%" height="100%" aria-hidden>
        {wires.map((wr) => {
          const shown = wr.depth <= level
          return (
            <g key={wr.key}>
              <motion.path
                d={wr.d}
                initial={false}
                animate={{ pathLength: shown ? 1 : 0, opacity: shown ? 1 : 0 }}
                transition={reduce ? { duration: 0 } : { duration: 0.55, ease: EASE }}
              />
              <motion.circle
                cx={wr.end[0]}
                cy={wr.end[1]}
                r="4"
                initial={false}
                animate={{ opacity: shown ? 1 : 0 }}
                transition={reduce ? { duration: 0 } : { duration: 0.3, delay: shown ? 0.4 : 0 }}
              />
            </g>
          )
        })}
      </svg>
      {renderNode(root, 'n', 0, null)}
    </div>
  )
}

/* ======================= Memory hierarchy pyramid ======================= */

const BAND = ['c', 'c', 'c', 'c', 'c', 'm', 's', 's']

export function Pyramid({ levels, axes, shownLevels, axesOn, curLevel }: { levels: Level[]; axes: { left: string; right: string }; shownLevels: number; axesOn: boolean; curLevel: number | null }) {
  const rv = useReveal()
  const [ref, w] = useWidth<HTMLDivElement>()
  const narrow = w > 0 && w < 640
  const n = levels.length
  return (
    <div ref={ref} className={`mm-pyr ${narrow ? 'is-narrow' : ''}`}>
      <motion.div className="mm-pyr-axis is-left" {...rv(axesOn, 0, 0)} data-cur={axesOn ? '' : undefined}>
        <span className="mm-pyr-axis-label">{axes.left}</span>
        <svg viewBox="0 0 16 100" preserveAspectRatio="none" aria-hidden>
          <path d="M8 2 V96" vectorEffect="non-scaling-stroke" />
        </svg>
        <span className="mm-pyr-arrow is-down" aria-hidden />
      </motion.div>
      <div className="mm-pyr-rows">
        {levels.map((l, i) => {
          const top = i / n
          const bot = (i + 1) / n
          const poly = `polygon(${50 - top * 50}% 0, ${50 + top * 50}% 0, ${50 + bot * 50}% 100%, ${50 - bot * 50}% 100%)`
          const shown = i < shownLevels
          const cur = curLevel === i
          const hw = ((top + bot) / 2) * 50
          return (
            <motion.div key={l.level} className={`mm-pyr-row ${cur ? 'is-cur' : ''}`} data-cur={cur ? '' : undefined} {...rv(shown, 0, 8)}>
              <div className="mm-pyr-shape" style={{ ['--hw' as string]: `${hw}%` }}>
                <span className={`mm-pyr-band b-${BAND[i]}`} style={{ clipPath: poly }} />
                <span className="mm-pyr-leader" aria-hidden />
                {l.cost && <span className="mm-cost in-band">{l.cost}</span>}
              </div>
              <div className="mm-pyr-data">
                <span className="mm-pyr-dname">{l.level}</span>
                <span className="mm-pyr-size">{l.size}</span>
                <span className="mm-pyr-lat">{l.latency}</span>
                {l.cost && <span className="mm-cost in-data">{l.cost}</span>}
              </div>
            </motion.div>
          )
        })}
      </div>
      <motion.div className="mm-pyr-axis is-right" {...rv(axesOn, 0.15, 0)}>
        <span className="mm-pyr-arrow is-up" aria-hidden />
        <svg viewBox="0 0 16 100" preserveAspectRatio="none" aria-hidden>
          <path d="M8 4 V98" vectorEffect="non-scaling-stroke" />
        </svg>
        <span className="mm-pyr-axis-label">{axes.right}</span>
      </motion.div>
    </div>
  )
}

/* ======================= Comparison tables ======================= */

export function CompareTable({ data, step, mono, compact }: { data: TableData; step: number; mono?: boolean; compact?: boolean }) {
  const rv = useReveal()
  const [ref, w] = useWidth<HTMLDivElement>()
  const stacked = w > 0 && w < (compact ? 440 : 720)
  const cols = data.columns.length
  return (
    <div ref={ref} className={`mm-table ${stacked ? 'is-stacked' : ''} ${mono ? 'is-mono' : ''} ${compact ? 'is-compact' : ''}`} role="table" style={{ ['--cols' as string]: cols - 1 }}>
      {!stacked && (
        <div className="mm-tr is-head" role="row">
          {data.columns.map((c) => (
            <div key={c} className="mm-th" role="columnheader">
              {c}
            </div>
          ))}
        </div>
      )}
      {data.rows.map((r, i) => {
        const shown = step >= i
        const cur = step === i
        return (
          <motion.div key={r[0]} className={`mm-tr ${cur ? 'is-cur' : ''}`} role="row" data-cur={cur ? '' : undefined} {...rv(shown, 0, 12)}>
            <div className="mm-td is-label" role="rowheader">
              <span className="mm-td-pad" aria-hidden />
              {r[0]}
            </div>
            {r.slice(1).map((c, k) => (
              <div key={k} className="mm-td" role="cell">
                {stacked && <span className="mm-td-col">{data.columns[k + 1]}</span>}
                <span>{c}</span>
              </div>
            ))}
          </motion.div>
        )
      })}
    </div>
  )
}

/* ======================= DDR bars drawn from the same table cells ======================= */

export function DdrBars({ data, step }: { data: TableData; step: number }) {
  const reduce = useReducedMotion()
  const metrics = [1, 2, 3].map((c) => ({
    title: data.columns[c],
    cells: data.rows.map((r) => r[c]),
    max: Math.max(...data.rows.map((r) => num(r[c]))),
    tone: ['is-clock', 'is-xfer', 'is-volt'][c - 1],
  }))
  return (
    <div className="mm-bars">
      {metrics.map((m) => (
        <div key={m.title} className={`mm-bars-panel ${m.tone}`}>
          <div className="mm-bars-title">{m.title}</div>
          <div className="mm-bars-grid">
            {data.rows.map((r, i) => {
              const shown = step >= i
              const pct = (num(m.cells[i]) / m.max) * 100
              return (
                <Fragment key={r[0]}>
                  <span className={`mm-bars-std ${step === i ? 'is-cur' : ''}`} style={{ opacity: shown ? 1 : 0.35 }}>
                    {r[0]}
                  </span>
                  <span className="mm-bars-lane">
                    <motion.span
                      className={`mm-bars-fill ${step === i ? 'is-cur' : ''}`}
                      initial={false}
                      animate={{ width: shown ? `${pct}%` : '0%' }}
                      transition={reduce ? { duration: 0 } : { duration: 0.8, ease: EASE, delay: shown ? 0.1 : 0 }}
                    />
                  </span>
                  <motion.span className="mm-bars-val" initial={false} animate={{ opacity: shown ? 1 : 0 }} transition={reduce ? { duration: 0 } : { duration: 0.3, delay: shown ? 0.5 : 0 }}>
                    {m.cells[i]}
                  </motion.span>
                </Fragment>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}
