import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useLang } from '../../i18n'
import type { Bias } from './data'
import { DividerCircuit, FixedCircuit, SelfCircuit } from './schematics'
import { StepBar } from './StepBar'
import { sym } from './sym'

/** Adds `is-seen` once the element first scrolls into view (drives the trace draw-on). */
export function useSeen<T extends Element>() {
  const ref = useRef<T>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || seen) return
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) setSeen(true)
    }, { threshold: 0.15 })
    io.observe(el)
    return () => io.disconnect()
  }, [seen])
  return [ref, seen] as const
}

/** The source keeps two formulas on one line separated by spaces; keep them apart visibly. */
export function Formula({ text }: { text: string }): ReactNode {
  const parts = text.split(/\s{3,}/)
  return parts.map((p, i) => (
    <span key={i} className="jf-fx-part">
      {sym(p, `f${i}`)}
    </span>
  ))
}

const circuits = { vd: DividerCircuit, self: SelfCircuit, fixed: FixedCircuit }

export function BiasSection({
  bias,
  step,
  onStep,
  onOpenAid,
}: {
  bias: Bias
  step: number
  onStep: (n: number) => void
  onOpenAid: () => void
}) {
  const { t, dir } = useLang()
  const [figRef, seen] = useSeen<HTMLDivElement>()
  const [hover, setHover] = useState<number | null>(null)
  const listRef = useRef<HTMLOListElement>(null)
  const total = bias.formulas.length
  const active = step - 1
  const shown = hover !== null && hover < step ? hover : active
  const hot = useMemo(() => new Set(shown >= 0 ? bias.formulas[shown].parts : []), [shown, bias])
  const Circuit = circuits[bias.id]

  useEffect(() => {
    if (active < 0 || !matchMedia('(min-width: 900px)').matches) return
    const row = listRef.current?.children[active] as HTMLElement | undefined
    row?.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }, [active])

  return (
    <div className="jf-bias">
      <div className="jf-bias-fig">
        <div ref={figRef} className={'jf-board' + (seen ? ' is-seen' : '')} dir="ltr">
          <Circuit hot={hot} />
        </div>
        <div className="jf-now" dir="ltr" aria-live="polite">
          {active >= 0 ? (
            <>
              <span className="jf-num mono">{active + 1}</span>
              <span className="jf-now-fx">
                <Formula text={bias.formulas[active].text} />
              </span>
            </>
          ) : (
            <span className="jf-now-idle" dir={dir}>{t({ ar: 'تقدّم خطوة لإظهار أول معادلة', en: 'Step forward to reveal the first formula' })}</span>
          )}
        </div>
        <StepBar step={step} total={total} onStep={(n) => onStep(Math.max(0, Math.min(total, n)))} />
      </div>

      <div className="jf-bias-text">
        <ol ref={listRef} className="jf-fx-list" dir="ltr">
          {bias.formulas.map((f, k) => {
            const isShown = k < step
            const isActive = k === active
            const isShockley = f.text.includes('I_{DSS} (1')
            return (
              <li key={k} className={'jf-fx' + (isShown ? ' is-shown' : '') + (isActive ? ' is-active' : '')}>
                <button
                  className="jf-fx-btn"
                  onClick={() => onStep(k + 1)}
                  onMouseEnter={() => setHover(k)}
                  onMouseLeave={() => setHover(null)}
                  aria-current={isActive ? 'step' : undefined}
                  aria-label={isShown ? undefined : `${t({ ar: 'إظهار المعادلة', en: 'Reveal formula' })} ${k + 1}`}
                >
                  <span className="jf-num mono">{k + 1}</span>
                  <span className="jf-fx-slot">
                    <span className="jf-fx-text" aria-hidden={!isShown}>
                      <Formula text={f.text} />
                    </span>
                    <span className="jf-fx-ghost" aria-hidden="true" />
                  </span>
                </button>
                {isShockley && isShown && (
                  <button className="jf-link" onClick={onOpenAid} dir={dir}>
                    <span>{t({ ar: 'جرّبها على منحنى النقل', en: 'Try it on the transfer curve' })}</span>
                  </button>
                )}
              </li>
            )
          })}
        </ol>
        {bias.notes.length > 0 && (
          <ul className="jf-notes" dir="ltr">
            {bias.notes.map((n, i) => (
              <li key={i}>
                <span>{sym(n, `n${i}`)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
