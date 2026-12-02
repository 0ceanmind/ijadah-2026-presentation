import { useEffect, useRef } from 'react'
import { useLang } from '../../i18n'
import { IconChevron, IconClose, IconZoomIn } from '../../ui/Icons'
import { doc, figureSrc } from './data'
import { sym } from './sym'

export const figures = doc.problems.filter((p) => p.figure).map((p) => ({ n: p.n, src: figureSrc(p.figure!) }))

export function Problems({ onOpen }: { onOpen: (n: number) => void }) {
  const { t, dir } = useLang()
  return (
    <ol className="jf-probs" dir="ltr">
      {doc.problems.map((p) => (
        <li key={p.n} className={'jf-prob' + (p.figure ? ' has-fig' : '')} data-prob={p.n}>
          <span className="jf-prob-pad mono" aria-hidden="true">
            {p.n}
          </span>
          <p className="jf-prob-text" dir="ltr">
            <span className="sr-only">{p.n}. </span>
            {sym(p.text, `p${p.n}`)}
          </p>
          {p.figure && (
            <button
              className="jf-prob-fig"
              onClick={() => onOpen(p.n)}
              aria-label={`${t({ ar: 'تكبير شكل المسألة', en: 'Enlarge the figure of problem' })} ${p.n}`}
            >
              <img src={figureSrc(p.figure)} alt="" loading="lazy" decoding="async" />
              <span className="jf-prob-zoom" aria-hidden="true" dir={dir}>
                <IconZoomIn size={16} />
                <span>{t({ ar: 'تكبير', en: 'Enlarge' })}</span>
              </span>
            </button>
          )}
        </li>
      ))}
    </ol>
  )
}

/** Figure viewer inside the sheet: Escape and arrows are captured before the overlay sees them. */
export function Lightbox({ n, onNav, onClose }: { n: number; onNav: (n: number) => void; onClose: () => void }) {
  const { t, dir } = useLang()
  const closeRef = useRef<HTMLButtonElement>(null)
  const i = figures.findIndex((f) => f.n === n)
  const fig = figures[i]
  const prev = figures[i - 1]
  const next = figures[i + 1]

  useEffect(() => {
    closeRef.current?.focus()
  }, [])

  useEffect(() => {
    const fwd = dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight'
    const back = dir === 'rtl' ? 'ArrowRight' : 'ArrowLeft'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        e.preventDefault()
        onClose()
      } else if (e.key === fwd || e.key === back || e.key === 'PageDown' || e.key === 'PageUp' || e.key === ' ') {
        e.stopPropagation()
        e.preventDefault()
        const forward = e.key === fwd || e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey)
        const to = forward ? next : prev
        if (to) onNav(to.n)
      }
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [dir, next, prev, onClose, onNav])

  if (!fig) return null
  return (
    <div className="jf-lb" role="dialog" aria-modal="true" aria-label={`${t({ ar: 'شكل المسألة', en: 'Figure of problem' })} ${n}`} onClick={onClose}>
      <div className="jf-lb-card" onClick={(e) => e.stopPropagation()}>
        <div className="jf-lb-head" dir={dir}>
          <span className="jf-lb-title">
            {t({ ar: 'شكل المسألة', en: 'Figure of problem' })} <bdi className="mono">{n}</bdi>
          </span>
          <div className="nav-btns">
            <button className="nav-btn is-prev" disabled={!prev} onClick={() => prev && onNav(prev.n)} aria-label={t({ ar: 'الشكل السابق', en: 'Previous figure' })}>
              <IconChevron />
            </button>
            <button className="nav-btn" disabled={!next} onClick={() => next && onNav(next.n)} aria-label={t({ ar: 'الشكل التالي', en: 'Next figure' })}>
              <IconChevron className="flip" />
            </button>
            <button ref={closeRef} className="nav-btn" onClick={onClose} aria-label={t({ ar: 'إغلاق الشكل', en: 'Close figure' })}>
              <IconClose />
            </button>
          </div>
        </div>
        <div className="jf-lb-img">
          <img key={fig.src} src={fig.src} alt={`Problem ${n} circuit figure`} />
        </div>
      </div>
    </div>
  )
}
