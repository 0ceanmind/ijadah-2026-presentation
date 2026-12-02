import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { pad2, useLang } from '../../i18n'
import { IconChevron } from '../../ui/Icons'
import { SLIDES } from './slides'
import { EASE } from './parts'
import './memory.css'

type Pos = { i: number; s: number; d: 1 | -1 }

/** `?mslide=N` (1-based) opens a slide; `&mstep=N` sets its step ("last" reveals everything). */
function initialPos(): Pos {
  const q = new URLSearchParams(location.search)
  const n = Math.min(SLIDES.length, Math.max(1, Number(q.get('mslide')) || 1)) - 1
  const st = q.get('mstep')
  const s = st === 'last' ? SLIDES[n].steps - 1 : Math.min(SLIDES[n].steps - 1, Math.max(0, Number(st) || 0))
  return { i: n, s, d: 1 }
}

function SlideFrame({ step, stage, children }: { step: number; stage: React.RefObject<HTMLDivElement | null>; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  useEffect(() => {
    const id = window.setTimeout(() => {
      const st = stage.current
      const el = ref.current?.querySelector<HTMLElement>('[data-cur]')
      if (!st || !el) return
      const sr = st.getBoundingClientRect()
      const er = el.getBoundingClientRect()
      const pad = 24
      let delta = 0
      if (er.bottom > sr.bottom - pad) delta = er.bottom - sr.bottom + pad
      if (er.top - delta < sr.top + pad) delta = er.top - sr.top - pad
      if (delta) st.scrollBy({ top: delta, behavior: reduce ? 'auto' : 'smooth' })
    }, 120)
    return () => window.clearTimeout(id)
  }, [step, stage, reduce])
  return (
    <div ref={ref} className="mm-slide" dir="ltr" lang="en">
      {children}
    </div>
  )
}

export default function MemoryDeck({ onClose }: { onClose: () => void }) {
  const { t, dir } = useLang()
  const reduce = useReducedMotion()
  const [pos, setPos] = useState<Pos>(initialPos)
  const root = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const def = SLIDES[pos.i]
  const last = SLIDES.length - 1

  const next = useCallback(
    () =>
      setPos((p) => {
        if (p.s < SLIDES[p.i].steps - 1) return { ...p, s: p.s + 1, d: 1 }
        if (p.i < SLIDES.length - 1) return { i: p.i + 1, s: 0, d: 1 }
        return p
      }),
    [],
  )
  const prev = useCallback(
    () =>
      setPos((p) => {
        if (p.s > 0) return { ...p, s: p.s - 1, d: -1 }
        if (p.i > 0) return { i: p.i - 1, s: SLIDES[p.i - 1].steps - 1, d: -1 }
        return p
      }),
    [],
  )
  const goSlide = useCallback((i: number) => setPos((p) => (i === p.i ? { ...p, s: 0 } : { i, s: 0, d: i > p.i ? 1 : -1 })), [])
  const goStep = useCallback((s: number) => setPos((p) => ({ ...p, s, d: s >= p.s ? 1 : -1 })), [])

  /* Take focus from the overlay's Close button so Space never activates it. */
  useEffect(() => {
    const id = requestAnimationFrame(() => root.current?.focus({ preventScroll: true }))
    return () => cancelAnimationFrame(id)
  }, [])

  useEffect(() => {
    const fwd = dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight'
    const back = dir === 'rtl' ? 'ArrowRight' : 'ArrowLeft'
    let ateSpace = false
    const down = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      if (e.key === ' ') {
        e.preventDefault()
        ateSpace = true
        if (e.shiftKey) prev()
        else next()
      } else if (e.key === fwd || e.key === 'PageDown') {
        e.preventDefault()
        next()
      } else if (e.key === back || e.key === 'PageUp') {
        e.preventDefault()
        prev()
      } else if (e.key === 'Home') {
        e.preventDefault()
        goSlide(0)
      } else if (e.key === 'End') {
        e.preventDefault()
        goSlide(SLIDES.length - 1)
      }
    }
    const up = (e: KeyboardEvent) => {
      if (e.key === ' ' && ateSpace) {
        e.preventDefault()
        ateSpace = false
      }
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
    }
  }, [dir, next, prev, goSlide])

  /* New slide starts at the top of the scroll area. */
  useLayoutEffect(() => {
    stage.current?.scrollTo({ top: 0 })
  }, [pos.i])

  /* Swipe: follows the chrome direction, like the arrow keys. */
  const touch = useRef<{ x: number; y: number } | null>(null)
  const onTouchStart = (e: React.TouchEvent) => {
    const p = e.touches[0]
    touch.current = { x: p.clientX, y: p.clientY }
  }
  const onTouchEnd = (e: React.TouchEvent) => {
    const s = touch.current
    touch.current = null
    if (!s) return
    const p = e.changedTouches[0]
    const dx = p.clientX - s.x
    const dy = p.clientY - s.y
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.4) return
    const forward = dir === 'rtl' ? dx > 0 : dx < 0
    if (forward) next()
    else prev()
  }

  const atStart = pos.i === 0 && pos.s === 0
  const atEnd = pos.i === last && pos.s === def.steps - 1
  const pct = (pos.i / last) * 100

  return (
    <div ref={root} className="mm-root" tabIndex={-1} dir={dir} aria-roledescription={t({ ar: 'عرض شرائح', en: 'slide deck' })}>
      <div ref={stage} className="mm-stage" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={pos.i}
            className="mm-slide-anim"
            initial={reduce ? { opacity: 0 } : { opacity: 0, x: pos.d * 36 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, x: pos.d * -24, transition: { duration: 0.18 } }}
            transition={reduce ? { duration: 0 } : { duration: 0.45, ease: EASE }}
          >
            <SlideFrame step={pos.s} stage={stage}>
              {def.render(pos.s, onClose)}
            </SlideFrame>
          </motion.div>
        </AnimatePresence>
      </div>

      <footer className="mm-rail">
        <div className="mm-counter" aria-live="polite" dir="ltr">
          <span className="sr-only">{t({ ar: 'الشريحة', en: 'Slide' })} </span>
          <b>{pad2(pos.i + 1)}</b> / {pad2(SLIDES.length)}
        </div>

        <nav className="mm-trace" aria-label={t({ ar: 'شرائح ذاكرة الحاسوب', en: 'Computer Memory slides' })}>
          <span className="mm-trace-line" aria-hidden />
          <span className="mm-trace-lit" aria-hidden style={{ width: `calc(${pct}% - ${(pct / 100) * 14}px)` }} />
          {SLIDES.map((sl, i) => (
            <button
              key={sl.n}
              className={`mm-pad ${i < pos.i ? 'is-past' : ''} ${i === pos.i ? 'is-current' : ''}`}
              onClick={() => goSlide(i)}
              aria-label={`${pad2(i + 1)} ${sl.label}`}
              aria-current={i === pos.i ? 'step' : undefined}
            >
              <span className="mm-pad-tip" dir="ltr">
                <span className="mm-mono">{pad2(i + 1)}</span> {sl.label}
              </span>
            </button>
          ))}
        </nav>

        <div className="mm-steps" style={{ visibility: def.steps > 1 ? 'visible' : 'hidden' } as CSSProperties}>
          <span className="mm-steps-label">
            {t({ ar: 'الخطوة', en: 'Step' })} <span className="mm-mono">{pos.s + 1}/{def.steps}</span>
          </span>
          <span className="mm-steps-pads">
            {Array.from({ length: def.steps }, (_, k) => (
              <button
                key={k}
                className={`mm-tp ${k < pos.s ? 'is-past' : ''} ${k === pos.s ? 'is-current' : ''}`}
                onClick={() => goStep(k)}
                aria-label={`${t({ ar: 'الخطوة', en: 'Step' })} ${k + 1}`}
                aria-current={k === pos.s ? 'step' : undefined}
                tabIndex={def.steps > 1 ? 0 : -1}
              />
            ))}
          </span>
        </div>

        <div className="nav-btns mm-navs">
          <button
            className="nav-btn is-prev"
            onClick={prev}
            disabled={atStart}
            aria-label={t({ ar: 'السابق', en: 'Previous' })}
            title={t({ ar: 'السابق (السهم أو Page Up)', en: 'Previous (arrow key or Page Up)' })}
          >
            <IconChevron />
          </button>
          <button
            className="nav-btn is-next"
            onClick={next}
            disabled={atEnd}
            aria-label={t({ ar: 'التالي', en: 'Next' })}
            title={t({ ar: 'التالي (السهم أو المسافة)', en: 'Next (arrow key or Space)' })}
          >
            <IconChevron className="flip" />
          </button>
        </div>
      </footer>
    </div>
  )
}
