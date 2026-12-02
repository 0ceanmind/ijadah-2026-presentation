import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useLang } from '../../i18n'
import { BiasSection } from './BiasSection'
import { biases, doc, sectionIndex, type SectionId } from './data'
import { Lightbox, Problems } from './Problems'
import { plain, sym } from './sym'
import { AID_STEPS, TransferAid } from './TransferAid'
import './jfet.css'

type Stepped = 'vd' | 'self' | 'fixed' | 'aid'
const totals: Record<Stepped, number> = {
  vd: biases[0].formulas.length,
  self: biases[1].formulas.length,
  fixed: biases[2].formulas.length,
  aid: AID_STEPS,
}
const isStepped = (s: SectionId): s is Stepped => s in totals

const norm = (s: string) => plain(s).toLowerCase().replace(/[\s_{}()]/g, '')

function Symbols() {
  const { t, dir } = useLang()
  const [q, setQ] = useState('')
  const rows = useMemo(() => {
    const n = norm(q)
    return n ? doc.symbols.filter((r) => norm(r.symbol).includes(n) || norm(r.name).includes(n)) : doc.symbols
  }, [q])
  return (
    <>
      <div className="jf-filter" dir={dir}>
        <label className="jf-filter-field">
          <svg viewBox="0 0 24 24" width={18} height={18} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round">
            <circle cx="10.5" cy="10.5" r="6" />
            <path d="M15 15l5 5" />
          </svg>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t({ ar: 'تصفية الرموز، مثل VGS أو Drain', en: 'Filter symbols, for example VGS or Drain' })}
            aria-label={t({ ar: 'تصفية الرموز', en: 'Filter symbols' })}
            dir="auto"
          />
        </label>
        <span className="jf-filter-count" aria-live="polite">
          <bdi className="mono">{rows.length}</bdi> {t({ ar: 'من', en: 'of' })} <bdi className="mono">{doc.symbols.length}</bdi>
        </span>
      </div>
      {rows.length > 0 ? (
        <dl className="jf-syms" dir="ltr">
          {rows.map((r) => (
            <div key={r.symbol} className="jf-sym">
              <dt className="mono">{sym(r.symbol, r.symbol)}</dt>
              <dd>{sym(r.name, r.symbol + 'n')}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="jf-empty" dir={dir}>
          {t({ ar: 'لا يوجد رمز يطابق هذا البحث.', en: 'No symbol matches this filter.' })}
        </p>
      )}
    </>
  )
}

function OfficialHeader() {
  const h = doc.header
  return (
    <div className="jf-official" dir="ltr">
      <div className="jf-official-en">
        {h.en.map((l) => (
          <p key={l}>{l}</p>
        ))}
      </div>
      <div className="jf-vet" role="img" aria-label={`${h.logoCaption.ar} ${h.logoCaption.en}`} />
      <div className="jf-official-ar" dir="rtl" lang="ar">
        {h.ar.map((l) => (
          <p key={l}>{l}</p>
        ))}
      </div>
    </div>
  )
}

export default function JfetSheet(_: { onClose: () => void }) {
  const { t, dir } = useLang()
  const scrollRef = useRef<HTMLDivElement>(null)
  const [current, setCurrent] = useState<SectionId>('header')
  const [steps, setSteps] = useState<Record<Stepped, number>>({ vd: 0, self: 0, fixed: 0, aid: 0 })
  const [lb, setLb] = useState<number | null>(null)
  const reduced = useMemo(() => matchMedia('(prefers-reduced-motion: reduce)').matches, [])

  const secEl = (id: SectionId) => scrollRef.current?.querySelector<HTMLElement>(`[data-sec="${id}"]`) ?? null
  const topOf = (el: Element) => {
    const sc = scrollRef.current!
    return el.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop
  }
  const scrollToEl = useCallback(
    (el: Element | null) => {
      const sc = scrollRef.current
      if (!sc || !el) return
      sc.scrollTo({ top: Math.max(0, topOf(el) - 12), behavior: reduced ? 'auto' : 'smooth' })
    },
    [reduced],
  )
  const goTo = useCallback((id: SectionId) => scrollToEl(secEl(id)), [scrollToEl])

  /* scroll spy */
  useEffect(() => {
    const sc = scrollRef.current
    if (!sc) return
    const spy = () => {
      const line = sc.scrollTop + sc.clientHeight * 0.3
      let cur: SectionId = 'header'
      if (sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 4) cur = 'problems'
      else
        for (const s of sectionIndex) {
          const el = secEl(s.id)
          if (el && topOf(el) <= line) cur = s.id
        }
      setCurrent(cur)
    }
    spy()
    sc.addEventListener('scroll', spy, { passive: true })
    window.addEventListener('resize', spy)
    return () => {
      sc.removeEventListener('scroll', spy)
      window.removeEventListener('resize', spy)
    }
  }, [])

  /* keep the active index entry visible on the phone strip */
  useEffect(() => {
    const b = document.querySelector<HTMLElement>(`.jf-index [data-to="${current}"]`)
    b?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: reduced ? 'auto' : 'smooth' })
  }, [current, reduced])

  /* the overlay focuses Close on mount; take focus so Space does not close the sheet */
  useEffect(() => {
    const id = setTimeout(() => scrollRef.current?.focus({ preventScroll: true }), 80)
    return () => clearTimeout(id)
  }, [])

  const setStep = useCallback((s: Stepped, n: number) => {
    setSteps((p) => ({ ...p, [s]: Math.max(0, Math.min(totals[s], n)) }))
  }, [])

  /* presenter keys */
  const stateRef = useRef({ current, steps, lb })
  stateRef.current = { current, steps, lb }
  useEffect(() => {
    const fwdKey = dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight'
    const backKey = dir === 'rtl' ? 'ArrowRight' : 'ArrowLeft'
    const onKey = (e: KeyboardEvent) => {
      const { current: cur, steps: st, lb: open } = stateRef.current
      if (open !== null || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return
      const tg = e.target instanceof Element ? e.target : null
      if (tg?.closest('input, textarea, select, [role="slider"], [contenteditable="true"]')) return
      const isSpace = e.key === ' '
      if (isSpace && tg?.closest('button')) return
      let dirn = 0
      if (e.key === fwdKey || e.key === 'PageDown' || (isSpace && !e.shiftKey)) dirn = 1
      else if (e.key === backKey || e.key === 'PageUp' || (isSpace && e.shiftKey)) dirn = -1
      if (!dirn) return
      e.preventDefault()
      const sc = scrollRef.current
      if (!sc) return
      const order = sectionIndex.map((s) => s.id)
      const at = order.indexOf(cur)

      if (isStepped(cur)) {
        const n = st[cur] + dirn
        if (n >= 0 && n <= totals[cur]) {
          setStep(cur, n)
          const el = secEl(cur)
          if (el && topOf(el) > sc.scrollTop + 4) scrollToEl(el)
          return
        }
      }
      if (cur === 'problems') {
        const blocks = Array.from(sc.querySelectorAll<HTMLElement>('[data-prob]'))
        const y = sc.scrollTop + 16
        if (dirn > 0) {
          const nx = blocks.find((b) => topOf(b) - 12 > y)
          if (nx) return scrollToEl(nx)
          return
        }
        const pv = [...blocks].reverse().find((b) => topOf(b) - 12 < y - 8)
        if (pv) return scrollToEl(pv)
      }
      const to = order[at + dirn]
      if (to) goTo(to)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [dir, goTo, scrollToEl, setStep])

  const curIdx = sectionIndex.findIndex((s) => s.id === current)

  return (
    <div className="jf" dir={dir}>
      <nav className="jf-index" aria-label={t({ ar: 'فهرس المستند', en: 'Document index' })} style={{ ['--p' as string]: curIdx / (sectionIndex.length - 1) }}>
        <ol>
          {sectionIndex.map((s, i) => (
            <li key={s.id}>
              <button
                data-to={s.id}
                className={'jf-index-btn' + (i < curIdx ? ' is-past' : '') + (s.id === current ? ' is-current' : '')}
                onClick={() => goTo(s.id)}
                aria-current={s.id === current ? 'location' : undefined}
              >
                <span className="jf-index-pad" aria-hidden="true" />
                <span className="jf-index-label">{t(s.label)}</span>
              </button>
            </li>
          ))}
        </ol>
        <p className="jf-keys">
          <kbd>{dir === 'rtl' ? '←' : '→'}</kbd>
          <kbd>{t({ ar: 'مسافة', en: 'Space' })}</kbd>
          <span>{t({ ar: 'للتقدّم خطوة', en: 'to step forward' })}</span>
        </p>
      </nav>

      <div className="jf-scroll" ref={scrollRef} tabIndex={-1}>
        <div className="jf-doc">
          <section className="jf-sec jf-sec-head" data-sec="header" aria-label={t({ ar: 'الترويسة', en: 'Header' })}>
            <OfficialHeader />
          </section>

          <section className="jf-sec" data-sec="symbols">
            <h3 className="jf-h" dir="ltr">
              {doc.title}
            </h3>
            <Symbols />
          </section>

          {biases.map((b) => (
            <section key={b.id} className="jf-sec" data-sec={b.id}>
              <h3 className="jf-h" dir="ltr">
                {b.title}
              </h3>
              <BiasSection bias={b} step={steps[b.id]} onStep={(n) => setStep(b.id, n)} onOpenAid={() => goTo('aid')} />
            </section>
          ))}

          <section className="jf-sec" data-sec="aid">
            <h3 className="jf-h" dir={dir}>
              {t({ ar: 'منحنى النقل: أداة تفاعلية', en: 'Transfer curve: an interactive aid' })}
            </h3>
            <TransferAid step={steps.aid} onStep={(n) => setStep('aid', n)} />
          </section>

          <section className="jf-sec" data-sec="problems">
            <h3 className="jf-h" dir="ltr">
              {doc.problemsTitle}
            </h3>
            <Problems onOpen={setLb} />
          </section>
        </div>
      </div>

      {lb !== null && <Lightbox n={lb} onNav={setLb} onClose={() => setLb(null)} />}
    </div>
  )
}
