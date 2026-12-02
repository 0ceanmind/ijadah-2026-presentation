import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useLang, type L } from '../../i18n'
import { IconChevron, IconExternal, IconPause, IconPlay } from '../../ui/Icons'
import { Schematic } from './Schematic'
import {
  F_EXPR,
  F_SIMPLIFIED,
  LEVEL,
  LEVEL_COUNT,
  NETLIST,
  ORDER,
  TRUTH,
  evaluate,
  exprOf,
  rowIndex,
  rowInputs,
  valuesLine,
  type Bit,
  type GateType,
  type InputId,
  type Inputs,
  type NetId,
} from './circuit'
import './logic.css'

const LOGISIM_URL = 'https://logisim.app/'
const STEPS = ORDER.length

const TABS: L[] = [
  { ar: 'الدائرة خطوة بخطوة', en: 'The circuit step by step' },
  { ar: 'Logisim مباشرة', en: 'Logisim live' },
  { ar: 'الشاهد الأصلي', en: 'Original evidence' },
]

const RULE: Record<GateType, L> = {
  NOT: { ar: 'العاكس يقلب قيمة مدخله', en: 'The inverter flips its input' },
  AND: { ar: 'تعطي AND القيمة 1 فقط إذا كان المدخلان كلاهما 1', en: 'AND gives 1 only when both inputs are 1' },
  OR: { ar: 'تعطي OR القيمة 1 إذا كان أحد المدخلين على الأقل 1', en: 'OR gives 1 when at least one input is 1' },
  NOR: { ar: 'بوابة NOR هي OR يتبعها عاكس: تعطي 1 فقط إذا كان المدخلان كلاهما 0', en: 'NOR is OR followed by NOT: 1 only when both inputs are 0' },
}

export default function LogicLab(_: { onClose: () => void }) {
  const { t, dir } = useLang()
  const reduce = useReducedMotion() ?? false
  const rootRef = useRef<HTMLDivElement>(null)

  const [tab, setTab] = useState(0)
  const [inputs, setInputs] = useState<Inputs>({ A: 0, B: 0, C: 0 })
  const [step, setStep] = useState(0)
  const [cause, setCause] = useState<'step' | 'input'>('step')
  const [filled, setFilled] = useState<boolean[]>(() => Array(8).fill(false))
  const [playing, setPlaying] = useState(false)

  const values = useMemo(() => evaluate(inputs), [inputs])
  const activeGate = step > 0 ? ORDER[step - 1] : null
  const isRevealed = useCallback(
    (n: NetId) => n === 'A' || n === 'B' || n === 'C' || ORDER.findIndex((g) => g.id === n) < step,
    [step],
  )

  /* Overlay focuses Close on mount; move focus into the lab so Space steps instead of closing. */
  useEffect(() => {
    const id = window.setTimeout(() => rootRef.current?.focus({ preventScroll: true }), 80)
    return () => window.clearTimeout(id)
  }, [])

  const go = useCallback((d: number) => {
    setPlaying(false)
    setCause('step')
    setStep((s) => Math.max(0, Math.min(STEPS, s + d)))
  }, [])
  const goTo = useCallback((s: number) => {
    setPlaying(false)
    setCause('step')
    setStep(s)
  }, [])

  useEffect(() => {
    if (tab !== 0) return
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented) return
      const target = e.target as HTMLElement | null
      const inRoot = !!target && !!rootRef.current?.contains(target)
      const onControl = inRoot && !!target?.closest?.('button, a, input, select, textarea, [role="button"]')
      const fwd = dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight'
      const back = dir === 'rtl' ? 'ArrowRight' : 'ArrowLeft'
      if (e.key === fwd || e.key === 'PageDown') go(1)
      else if (e.key === back || e.key === 'PageUp') go(-1)
      else if (e.key === ' ' && !onControl) go(e.shiftKey ? -1 : 1)
      else if (e.key === 'Home' && !onControl) goTo(0)
      else if (e.key === 'End' && !onControl) goTo(STEPS)
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [tab, dir, go, goTo])

  const toggle = useCallback((id: InputId) => {
    setCause('input')
    setInputs((p) => ({ ...p, [id]: (p[id] ? 0 : 1) as Bit }))
  }, [])

  const fillRow = useCallback((i: number, stop: boolean) => {
    setFilled((p) => {
      const n = [...p]
      n[i] = true
      return n
    })
    setInputs(rowInputs(i))
    setCause('input')
    setStep(STEPS)
    if (stop) setPlaying(false)
  }, [])

  /* Auto-play: one row at a time; the schematic shows each row fully propagated. */
  useEffect(() => {
    if (!playing) return
    const next = filled.indexOf(false)
    if (next < 0) return
    const id = window.setTimeout(() => fillRow(next, filled.filter((f) => !f).length === 1), reduce ? 700 : 1600)
    return () => window.clearTimeout(id)
  }, [playing, filled, fillRow, reduce])

  const play = () => {
    if (playing) return setPlaying(false)
    let base = filled
    if (base.every(Boolean)) {
      base = Array(8).fill(false)
      setFilled(base)
    }
    const next = base.indexOf(false)
    fillRow(next, false)
    setPlaying(base.filter((f) => !f).length > 1)
  }
  const nextRow = () => {
    const next = filled.indexOf(false)
    if (next >= 0) fillRow(next, true)
  }
  const clearRows = () => {
    setPlaying(false)
    setFilled(Array(8).fill(false))
  }

  /* iframe: mounted on first visit, kept alive after; fallback if it never reports load. */
  const [liveVisited, setLiveVisited] = useState(false)
  const [liveLoaded, setLiveLoaded] = useState(false)
  const [liveFailed, setLiveFailed] = useState(false)
  useEffect(() => {
    if (tab !== 1 || liveLoaded) return
    const id = window.setTimeout(() => setLiveFailed(true), 6000)
    return () => window.clearTimeout(id)
  }, [tab, liveLoaded])

  const selectTab = (i: number) => {
    setTab(i)
    if (i === 1) setLiveVisited(true)
    if (i !== 0) setPlaying(false)
  }

  const currentRow = rowIndex(inputs)
  const level = activeGate ? LEVEL[activeGate.id] : 0
  const doneCount = filled.filter(Boolean).length
  const pinLabel = (id: InputId, v: Bit) =>
    t({ ar: `المدخل ${id} يساوي ${v}، اضغط للتبديل`, en: `Input ${id} is ${v}, press to toggle` })

  return (
    <div className="lg" ref={rootRef} tabIndex={-1}>
      <div className="lg-tabs" role="tablist" aria-label={t({ ar: 'أقسام المختبر المنطقي', en: 'Logic lab sections' })}>
        {TABS.map((l, i) => (
          <button
            key={i}
            role="tab"
            id={`lg-tab-${i}`}
            aria-selected={tab === i}
            aria-controls={`lg-panel-${i}`}
            className="lg-tab"
            onClick={() => selectTab(i)}
          >
            {t(l)}
          </button>
        ))}
      </div>

      {tab === 0 && (
        <div className="lg-panel lg-stepview" role="tabpanel" id="lg-panel-0" aria-labelledby="lg-tab-0">
          <section className="lg-main">
            <div className="lg-board">
              <div className="lg-board-scroll" dir="ltr">
                <Schematic
                  values={values}
                  isRevealed={isRevealed}
                  active={activeGate?.id ?? null}
                  onToggle={toggle}
                  pulses={!reduce}
                  ripple={!reduce && cause === 'input'}
                  label={t({ ar: 'مخطط الدائرة المنطقية', en: 'Logic circuit schematic' })}
                  pinLabel={pinLabel}
                />
              </div>
              <Legend />
            </div>

            <div className="lg-stepper">
              <div className="nav-btns">
                <button className="nav-btn is-prev" onClick={() => go(-1)} disabled={step === 0} aria-label={t({ ar: 'الخطوة السابقة', en: 'Previous step' })}>
                  <IconChevron />
                </button>
                <button className="nav-btn is-next" onClick={() => go(1)} disabled={step === STEPS} aria-label={t({ ar: 'الخطوة التالية', en: 'Next step' })}>
                  <IconChevron className="flip" />
                </button>
              </div>
              <StepTrack step={step} onPick={goTo} />
              <p className="lg-count">
                <span>{step === 0 ? t({ ar: 'المدخلات', en: 'Inputs' }) : t({ ar: `المستوى ${level} من ${LEVEL_COUNT}`, en: `Level ${level} of ${LEVEL_COUNT}` })}</span>
                <span className="lg-count-step">{t({ ar: `الخطوة ${step} من ${STEPS}`, en: `Step ${step} of ${STEPS}` })}</span>
              </p>
              <div className="lg-stepper-tools">
                <button className="rail-btn" onClick={() => goTo(0)} disabled={step === 0}>
                  {t({ ar: 'من البداية', en: 'Restart' })}
                </button>
                <button className="rail-btn" onClick={() => goTo(STEPS)} disabled={step === STEPS}>
                  {t({ ar: 'إظهار الكل', en: 'Show all' })}
                </button>
              </div>
            </div>

            <div className="lg-readout">
              <div className="lg-explain" aria-live="polite">
                {activeGate ? (
                  <>
                    <p className="lg-explain-text">
                      <span className="lg-explain-gate mono" dir="ltr">
                        {activeGate.id} {activeGate.type}
                      </span>
                      {t(RULE[activeGate.type])}
                    </p>
                    <p className="lg-formula mono" dir="ltr">
                      {activeGate.id === 'U8' ? 'F' : activeGate.id} = {localExpr(activeGate)} = {valuesLine(activeGate, values)}
                    </p>
                  </>
                ) : (
                  <p className="lg-explain-text">
                    {t({
                      ar: 'المدخلات جاهزة. اضغط على أي مدخل ذهبي لتغيير قيمته، ثم تقدّم عبر البوابات بوابة بعد بوابة.',
                      en: 'Inputs are set. Press any gold input pad to toggle it, then step through the gates one at a time.',
                    })}
                  </p>
                )}
              </div>
              <Expression step={step} reduce={reduce} fValue={values.U8} />
              <p className="lg-keys">
                {t({ ar: 'للتنقل: الأسهم أو مفتاح المسافة', en: 'To step: arrow keys or Space' })}
              </p>
            </div>
          </section>

          <aside className="lg-side">
            <section className="lg-card lg-tt" aria-labelledby="lg-tt-title">
              <header className="lg-card-head">
                <h3 id="lg-tt-title">{t({ ar: 'جدول الحقيقة', en: 'Truth table' })}</h3>
                <span className="lg-tt-count mono" dir="ltr">
                  {doneCount}/8
                </span>
              </header>
              <div className="lg-tt-ctrl">
                <button className={`rail-btn${playing ? ' is-on' : ''}`} onClick={play}>
                  {playing ? <IconPause size={18} /> : <IconPlay size={18} />}
                  <span>{playing ? t({ ar: 'إيقاف', en: 'Pause' }) : t({ ar: 'تشغيل تلقائي', en: 'Auto-play' })}</span>
                </button>
                <button className="rail-btn" onClick={nextRow} disabled={doneCount === 8}>
                  {t({ ar: 'الصف التالي', en: 'Next row' })}
                </button>
                <button className="rail-btn" onClick={clearRows} disabled={doneCount === 0}>
                  {t({ ar: 'مسح', en: 'Clear' })}
                </button>
              </div>
              <div className="lg-tt-table" dir="ltr" role="group" aria-label={t({ ar: 'صفوف جدول الحقيقة', en: 'Truth table rows' })}>
                <div className="lg-tt-row is-head" aria-hidden="true">
                  <span>A</span>
                  <span>B</span>
                  <span>C</span>
                  <span className="lg-tt-f">F</span>
                </div>
                {TRUTH.map((r, i) => (
                  <button
                    key={i}
                    className={`lg-tt-row${i === currentRow ? ' is-current' : ''}${filled[i] ? ' is-filled' : ''}`}
                    onClick={() => fillRow(i, true)}
                    aria-label={`A=${r.A}, B=${r.B}, C=${r.C}${filled[i] ? `, F=${r.F}` : ''}`}
                    aria-current={i === currentRow ? 'true' : undefined}
                  >
                    <span>{r.A}</span>
                    <span>{r.B}</span>
                    <span>{r.C}</span>
                    <span className="lg-tt-f">
                      <AnimatePresence initial={false}>
                        {filled[i] ? (
                          <motion.span
                            key="v"
                            className={`lg-tt-val${r.F ? ' is-hi' : ''}`}
                            initial={reduce ? false : { opacity: 0, scale: 0.6 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                          >
                            {r.F}
                          </motion.span>
                        ) : (
                          <span key="e" className="lg-tt-empty" aria-hidden="true" />
                        )}
                      </AnimatePresence>
                    </span>
                  </button>
                ))}
              </div>
              <p className="lg-hint">{t({ ar: 'اضغط على أي صف لضبط المدخلات عليه.', en: 'Press any row to set the inputs to it.' })}</p>
            </section>
          </aside>
        </div>
      )}

      {liveVisited && (
        <div
          className="lg-panel lg-live"
          role="tabpanel"
          id="lg-panel-1"
          aria-labelledby="lg-tab-1"
          hidden={tab !== 1}
        >
          <div className="lg-live-bar">
            <p>
              {t({
                ar: 'محاكي Logisim المجاني الذي تمت مشاركته مع الزملاء، يعمل هنا مباشرة داخل العرض.',
                en: 'The free Logisim web simulator that was shared with colleagues, running live inside the presentation.',
              })}
            </p>
            <a className="rail-btn lg-live-link" href={LOGISIM_URL} target="_blank" rel="noopener noreferrer">
              <IconExternal size={18} />
              <span>{t({ ar: 'فتح في تبويب جديد', en: 'Open in a new tab' })}</span>
            </a>
          </div>
          <div className="lg-live-frame">
            {!liveLoaded && !liveFailed && <p className="lg-live-wait">{t({ ar: 'جار تحميل المحاكي', en: 'Loading the simulator' })}</p>}
            {liveFailed && !liveLoaded && (
              <div className="lg-live-fail">
                <p>{t({ ar: 'تعذر عرض المحاكي داخل الصفحة.', en: 'The simulator could not load here.' })}</p>
                <a className="rail-btn is-on" href={LOGISIM_URL} target="_blank" rel="noopener noreferrer">
                  <IconExternal size={18} />
                  <span>{t({ ar: 'فتح Logisim في تبويب جديد', en: 'Open Logisim in a new tab' })}</span>
                </a>
              </div>
            )}
            <iframe
              src={LOGISIM_URL}
              title={t({ ar: 'محاكي Logisim', en: 'Logisim simulator' })}
              className={liveLoaded ? 'is-ready' : ''}
              allow="clipboard-read; clipboard-write; fullscreen"
              onLoad={() => {
                setLiveLoaded(true)
                setLiveFailed(false)
              }}
            />
          </div>
        </div>
      )}

      {tab === 2 && (
        <div className="lg-panel lg-compare" role="tabpanel" id="lg-panel-2" aria-labelledby="lg-tab-2">
          <figure className="lg-card lg-fig">
            <div className="lg-fig-media">
              <img
                src="/media/full/image9.webp"
                width={800}
                height={445}
                alt={t({ ar: 'لقطة الدائرة المنطقية الأصلية في Logisim', en: 'Original logic circuit screenshot in Logisim' })}
              />
            </div>
            <figcaption>{t({ ar: 'اللقطة الأصلية من Logisim', en: 'Original Logisim screenshot' })}</figcaption>
          </figure>
          <figure className="lg-card lg-fig">
            <div className="lg-fig-media lg-fig-redraw">
              <Schematic
                values={evaluate({ A: 0, B: 0, C: 0 })}
                isRevealed={() => true}
                label={t({ ar: 'إعادة رسم الدائرة', en: 'Redrawn circuit' })}
              />
            </div>
            <figcaption>
              {t({ ar: 'إعادة الرسم في هذا العرض بالمدخلات نفسها', en: 'Redrawn here with the same inputs' })}{' '}
              <span className="mono" dir="ltr">
                (A = B = C = 0)
              </span>
            </figcaption>
          </figure>
          <div className="lg-compare-notes">
            <p>
              {t({
                ar: 'في اللقطة الأصلية تحمل الأسلاك الأفتح القيمة 1 والأغمق القيمة 0، وفي إعادة الرسم تحمل الأسلاك النحاسية العريضة القيمة 1.',
                en: 'In the original, lighter wires carry 1 and darker wires carry 0; in the redraw, thick copper wires carry 1.',
              })}
            </p>
            <ul className="lg-netlist" dir="ltr">
              {NETLIST.map((g) => (
                <li key={g.id} className="mono">
                  <b>{g.id}</b> {g.type}({g.inputs.join(', ')})
                </li>
              ))}
              <li className="mono lg-netlist-f">
                <b>F</b> = {F_EXPR}
              </li>
            </ul>
          </div>
        </div>
      )}
    </div>
  )
}

/** Short form for the step line: long sub-expressions are written with their driving designators. */
function localExpr(g: (typeof ORDER)[number]): string {
  const e = exprOf(g.id)
  if (e.length <= 16) return e
  const [a, b] = g.inputs
  return g.type === 'NOR' ? `(${a} + ${b})'` : g.type === 'OR' ? `${a} + ${b}` : `${a}·${b}`
}

function Legend() {
  const { t } = useLang()
  return (
    <ul className="lg-legend">
      <li>
        <svg width="34" height="12" aria-hidden="true">
          <path d="M3 6H31" className="lg-sw is-hi" />
        </svg>
        {t({ ar: 'يحمل 1', en: 'carries 1' })}
      </li>
      <li>
        <svg width="34" height="12" aria-hidden="true">
          <path d="M3 6H31" className="lg-sw is-lo" />
        </svg>
        {t({ ar: 'يحمل 0', en: 'carries 0' })}
      </li>
      <li>
        <svg width="34" height="12" aria-hidden="true">
          <path d="M3 6H31" className="lg-sw is-idle" />
        </svg>
        {t({ ar: 'لم يُحسب بعد', en: 'not evaluated yet' })}
      </li>
    </ul>
  )
}

function StepTrack({ step, onPick }: { step: number; onPick: (s: number) => void }) {
  const { t } = useLang()
  const groups = Array.from({ length: LEVEL_COUNT }, (_, l) => ORDER.map((g, i) => ({ g, i })).filter(({ g }) => LEVEL[g.id] === l + 1))
  return (
    <div className="lg-track" dir="ltr">
      {groups.map((grp, l) => (
        <div key={l} className="lg-track-group">
          <div className="lg-track-pads">
            {grp.map(({ g, i }) => (
              <button
                key={g.id}
                className={`lg-track-pad${i < step ? ' is-done' : ''}${i === step - 1 ? ' is-current' : ''}`}
                onClick={() => onPick(i + 1)}
                aria-label={t({ ar: `انتقل إلى البوابة ${g.id}`, en: `Go to gate ${g.id}` })}
              >
                <span className="mono">{g.id}</span>
              </button>
            ))}
          </div>
          <span className="lg-track-level mono">L{l + 1}</span>
        </div>
      ))}
    </div>
  )
}

function Expression({ step, reduce, fValue }: { step: number; reduce: boolean; fValue: Bit }) {
  const { t } = useLang()
  const shown = ORDER.slice(0, Math.min(step, STEPS - 1))
  const done = step === STEPS
  return (
    <div className="lg-expr">
      <h3 className="lg-expr-title">{t({ ar: 'التعبير المنطقي', en: 'Boolean expression' })}</h3>
      {step === 0 ? (
        <p className="lg-expr-empty">{t({ ar: 'يُبنى التعبير حدًا بعد حد مع كل خطوة.', en: 'The expression builds term by term with each step.' })}</p>
      ) : (
        <ol className="lg-chips" dir="ltr">
          <AnimatePresence initial={false}>
            {shown.map((g, i) => (
              <motion.li
                key={g.id}
                className={`lg-chip mono${!done && i === step - 1 ? ' is-current' : ''}`}
                initial={reduce ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? undefined : { opacity: 0, y: 8 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              >
                <span className="lg-chip-des">{g.id}</span>
                {exprOf(g.id)}
              </motion.li>
            ))}
          </AnimatePresence>
        </ol>
      )}
      <AnimatePresence initial={false}>
        {done && (
          <motion.div
            className="lg-result"
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            <p className="lg-result-main mono" dir="ltr">
              F = {F_EXPR} <span className={`lg-result-val${fValue ? ' is-hi' : ''}`}>= {fValue}</span>
            </p>
            <p className="lg-result-simple">
              <span>{t({ ar: 'بعد التبسيط', en: 'Simplified' })}</span>
              <span className="mono" dir="ltr">
                F = {F_SIMPLIFIED}
              </span>
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
