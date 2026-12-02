import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { useLang } from '../../i18n'
import { StepBar } from './StepBar'
import { sym } from './sym'

/*
 * Interactive aid built only on the document's own equation
 * I_D = I_DSS (1 - V_GS / V_P)^2, with fixed axes so the sliders visibly move the curve.
 */

const W = 600
const H = 400
const PX0 = 40
const PX1 = 548
const PY0 = 28
const PY1 = 334
const VMIN = -16
const IMAX = 35

const sx = (v: number) => PX0 + ((v - VMIN) / -VMIN) * (PX1 - PX0)
const sy = (i: number) => PY1 - (i / IMAX) * (PY1 - PY0)
const fmt = (n: number, d = 2) => n.toFixed(d).replace('-', '−')

export const AID_STEPS = 4

const stepText: { en?: string; chrome?: { ar: string; en: string } }[] = [
  { en: 'I_{DSS} = drain current at V_{GS} = 0' },
  { en: 'At cutoff: V_{GS} = V_{P} and I_{D} = 0' },
  { en: 'I_{D} = I_{DSS} (1 − V_{GS} / V_{P})^{2}' },
  {
    chrome: {
      ar: 'اسحب نقطة التشغيل Q على المنحنى، أو غيّر قيمتي I_{DSS} و V_{P}',
      en: 'Drag the operating point Q along the curve, or change I_{DSS} and V_{P}',
    },
  },
]

export function TransferAid({ step, onStep }: { step: number; onStep: (n: number) => void }) {
  const { t, dir } = useLang()
  const [idss, setIdss] = useState(12)
  const [vp, setVp] = useState(-6)
  const [k, setK] = useState(0.5) // V_GS / V_P, 0 at V_GS = 0, 1 at cutoff
  const svgRef = useRef<SVGSVGElement>(null)
  const dragging = useRef(false)

  const vgs = k * vp
  const id = idss * (1 - vgs / vp) ** 2
  const showQ = step >= 4

  let curve = ''
  for (let i = 0; i <= 64; i++) {
    const v = vp * (1 - i / 64)
    const c = idss * (1 - v / vp) ** 2
    curve += `${i ? 'L' : 'M'}${sx(v).toFixed(1)} ${sy(c).toFixed(1)} `
  }

  const setFromClient = (clientX: number) => {
    const svg = svgRef.current
    if (!svg) return
    const r = svg.getBoundingClientRect()
    const x = ((clientX - r.left) / r.width) * W
    const v = VMIN + ((x - PX0) / (PX1 - PX0)) * -VMIN
    setK(Math.max(0, Math.min(1, v / vp)))
  }
  const onDown = (e: PointerEvent<SVGSVGElement>) => {
    if (!showQ) return
    dragging.current = true
    e.currentTarget.setPointerCapture(e.pointerId)
    setFromClient(e.clientX)
  }
  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    if (dragging.current) setFromClient(e.clientX)
  }
  const onUp = () => {
    dragging.current = false
  }
  const onQKey = (e: KeyboardEvent<SVGGElement>) => {
    const d = e.shiftKey ? 1 : 0.1
    let v = vgs
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') v += d
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') v -= d
    else if (e.key === 'Home') v = vp
    else if (e.key === 'End') v = 0
    else return
    e.preventDefault()
    setK(Math.max(0, Math.min(1, v / vp)))
  }

  const xTicks = [-16, -12, -8, -4, 0]
  const yTicks = [0, 10, 20, 30]
  const qx = sx(vgs)
  const qy = sy(id)
  /* keep the Q label in the empty region under the curve, clear of the axis marks */
  const qLab: { x: number; y: number; a: 'start' | 'middle' | 'end' } =
    PY1 - qy < 40 ? { x: qx, y: qy - 24, a: 'middle' } : qx > PX1 - 40 ? { x: qx - 20, y: qy + 6, a: 'end' } : { x: qx + 18, y: qy + 24, a: 'start' }

  return (
    <div className="jf-aid">
      <div className="jf-aid-plot">
        <div className={'jf-board jf-aid-board is-seen' + ` is-step-${step}`} dir="ltr">
          <svg
            ref={svgRef}
            className={'jf-chart' + (showQ ? ' is-live' : '')}
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-label="Transfer characteristic: I_D against V_GS"
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
          >
            {xTicks.map((v) => (
              <g key={`x${v}`}>
                <path className="jf-grid" d={`M${sx(v)} ${PY0} V${PY1}`} />
                <text className="jf-tick" x={sx(v)} y={PY1 + 24} textAnchor="middle">
                  {fmt(v, 0)}
                </text>
              </g>
            ))}
            {yTicks.map((i) => (
              <g key={`y${i}`}>
                <path className="jf-grid" d={`M${PX0} ${sy(i)} H${PX1}`} />
                <text className="jf-tick" x={PX1 + 12} y={sy(i) + 5} textAnchor="start">
                  {i}
                </text>
              </g>
            ))}
            <path className="jf-axis" d={`M${PX0} ${PY1} H${PX1} M${PX1} ${PY0} V${PY1}`} />
            <text className="jf-axlab" x={PX0} y={PY1 + 54}>
              <tspan>V</tspan>
              <tspan dy={5} fontSize="0.7em">GS</tspan>
              <tspan dy={-5}> (V)</tspan>
            </text>
            <text className="jf-axlab" x={PX1 - 6} y={PY0 - 10} textAnchor="end">
              <tspan>I</tspan>
              <tspan dy={5} fontSize="0.7em">D</tspan>
              <tspan dy={-5}> (mA)</tspan>
            </text>

            {/* step 3: cutoff region and the square-law curve */}
            <g className={'jf-aid-curve' + (step >= 3 ? ' is-on' : '')}>
              <path className="jf-cutoff" d={`M${sx(VMIN)} ${PY1} H${sx(vp)}`} />
              <path className="jf-curve" d={curve} pathLength={1} />
            </g>

            {/* step 1: I_DSS at V_GS = 0 */}
            <g className={'jf-aid-mark' + (step >= 1 ? ' is-on' : '')}>
              <path className="jf-guide" d={`M${PX0} ${sy(idss)} H${PX1}`} />
              <circle className="jf-pad jf-pad-gold" cx={PX1} cy={sy(idss)} r={8} />
              <text className="jf-mark" x={PX1 - 14} y={sy(idss) - 12} textAnchor="end">
                <tspan>I</tspan>
                <tspan dy={5} fontSize="0.7em">DSS</tspan>
                <tspan dy={-5}> = {fmt(idss, 1)} mA</tspan>
              </text>
            </g>

            {/* step 2: cutoff at V_GS = V_P */}
            <g className={'jf-aid-mark' + (step >= 2 ? ' is-on' : '')}>
              <circle className="jf-pad jf-pad-gold" cx={sx(vp)} cy={PY1} r={8} />
              <text className="jf-mark" x={vp < -11 ? sx(vp) + 14 : sx(vp) - 14} y={PY1 - 16} textAnchor={vp < -11 ? 'start' : 'end'}>
                <tspan>V</tspan>
                <tspan dy={5} fontSize="0.7em">P</tspan>
                <tspan dy={-5}> = {fmt(vp, 1)} V</tspan>
              </text>
            </g>

            {/* step 4: draggable operating point */}
            {showQ && (
              <g className="jf-q">
                <path className="jf-proj" d={`M${qx} ${PY1} V${qy} H${PX1}`} />
                <g
                  className="jf-q-handle"
                  tabIndex={0}
                  role="slider"
                  aria-label="Operating point Q, V_GS"
                  aria-valuemin={vp}
                  aria-valuemax={0}
                  aria-valuenow={Number(vgs.toFixed(2))}
                  aria-valuetext={`V_GS ${fmt(vgs)} V, I_D ${fmt(id)} mA`}
                  onKeyDown={onQKey}
                >
                  <circle className="jf-q-hit" cx={qx} cy={qy} r={22} />
                  <circle className="jf-q-ring" cx={qx} cy={qy} r={12} />
                  <circle className="jf-q-dot" cx={qx} cy={qy} r={6} />
                </g>
                <text className="jf-qlab" x={qLab.x} y={qLab.y} textAnchor={qLab.a}>
                  Q
                </text>
              </g>
            )}
          </svg>
        </div>
        <StepBar step={step} total={AID_STEPS} onStep={(n) => onStep(Math.max(0, Math.min(AID_STEPS, n)))} />
      </div>

      <div className="jf-aid-side">
        <p className="jf-aid-lead" dir={dir}>
          {sym(t({ ar: 'المحور الأفقي هو V_{GS} والمحور الرأسي هو I_{D}. تقدّم خطوة بخطوة لبناء المنحنى من معادلة المستند.', en: 'The horizontal axis is V_{GS} and the vertical axis is I_{D}. Step forward to build the curve from the document’s equation.' }))}
        </p>

        <ol className="jf-fx-list jf-aid-steps">
          {stepText.map((s, i) => {
            const isShown = i < step
            const isActive = i === step - 1
            return (
              <li key={i} className={'jf-fx' + (isShown ? ' is-shown' : '') + (isActive ? ' is-active' : '')}>
                <button className="jf-fx-btn" onClick={() => onStep(i + 1)} dir={s.en ? 'ltr' : dir}>
                  <span className="jf-num mono">{i + 1}</span>
                  <span className="jf-fx-slot">
                    <span className={'jf-fx-text' + (s.chrome ? ' is-chrome' : '')} aria-hidden={!isShown}>
                      {sym(s.en ?? t(s.chrome!), `a${i}`)}
                    </span>
                    <span className="jf-fx-ghost" aria-hidden="true" />
                  </span>
                </button>
              </li>
            )
          })}
        </ol>

        <div className="jf-sliders" dir="ltr">
          <label className="jf-slider">
            <span className="jf-slider-head">
              <span className="jf-slider-sym">{sym('I_{DSS}')}</span>
              <output className="mono">{fmt(idss, 1)} mA</output>
            </span>
            <input type="range" min={1} max={32} step={0.5} value={idss} onChange={(e) => setIdss(Number(e.target.value))} />
          </label>
          <label className="jf-slider">
            <span className="jf-slider-head">
              <span className="jf-slider-sym">{sym('V_{P}')}</span>
              <output className="mono">{fmt(vp, 1)} V</output>
            </span>
            <input type="range" min={-15} max={-1} step={0.5} value={vp} onChange={(e) => setVp(Number(e.target.value))} />
          </label>
        </div>

        <div className={'jf-readout' + (showQ ? ' is-on' : '')} dir="ltr" aria-live="polite">
          <div className="jf-read-row">
            <span>{sym('V_{GS}')}</span>
            <span className="mono">{showQ ? `${fmt(vgs)} V` : '–'}</span>
          </div>
          <div className="jf-read-row">
            <span>{sym('I_{D}')}</span>
            <span className="mono">{showQ ? `${fmt(id)} mA` : '–'}</span>
          </div>
          <p className="jf-read-fx mono">
            {showQ ? (
              <>
                I<sub>D</sub> = {fmt(idss, 1)} (1 &#8722; ({fmt(vgs)}) / ({fmt(vp, 1)}))<sup>2</sup> = {fmt(id)} mA
              </>
            ) : (
              sym('I_{D} = I_{DSS} (1 − V_{GS} / V_{P})^{2}')
            )}
          </p>
        </div>
      </div>
    </div>
  )
}
