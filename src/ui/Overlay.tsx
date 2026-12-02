import { useEffect, useRef, type ReactNode } from 'react'
import { motion } from 'motion/react'
import { useLang } from '../i18n'
import { IconClose } from './Icons'

/**
 * Full-viewport host for the rebuilt materials (memory deck, JFET sheet, logic lab).
 * Provides the header with logo, title and close; Escape closes.
 * Children fill `.overlay-body` (flex: 1, min-height: 0) and own their own layout and keys.
 */
export function Overlay({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const { t } = useLang()
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const prevFocus = document.activeElement as HTMLElement | null
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      prevFocus?.focus?.()
    }
  }, [onClose])

  return (
    <motion.div
      className="overlay"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      initial={{ opacity: 0, clipPath: 'inset(8% 8% 8% 8% round 24px)' }}
      animate={{ opacity: 1, clipPath: 'inset(0% 0% 0% 0% round 0px)' }}
      exit={{ opacity: 0, clipPath: 'inset(6% 6% 6% 6% round 24px)' }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
    >
      <header className="overlay-head">
        <img className="overlay-logo" src="/media/logo.png" alt={t({ ar: 'شعارات رؤية عمان 2040 والكلية المهنية بشناص ووزارة العمل', en: 'Oman Vision 2040, Shinas Vocational College and Ministry of Labour logos' })} />
        <h2 className="overlay-title">{title}</h2>
        <button ref={closeRef} className="rail-btn" onClick={onClose} aria-label={t({ ar: 'إغلاق', en: 'Close' })}>
          <IconClose />
          <span>{t({ ar: 'إغلاق', en: 'Close' })}</span>
        </button>
      </header>
      <div className="overlay-body">{children}</div>
    </motion.div>
  )
}
