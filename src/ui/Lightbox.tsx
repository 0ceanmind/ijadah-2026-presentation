import { useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import type { ImageMedia } from '../data/types'
import { useLang } from '../i18n'
import { IconClose, IconZoomIn, IconZoomOut } from './Icons'

/** Full-resolution evidence viewer with fit, zoom (wheel, buttons, double click) and drag to pan. */
export function Lightbox({ media, onClose }: { media: ImageMedia; onClose: () => void }) {
  const { t } = useLang()
  const canvasRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const [fit, setFit] = useState(1)
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [dragging, setDragging] = useState(false)
  const drag = useRef<{ x: number; y: number; px: number; py: number } | null>(null)

  const computeFit = useCallback(() => {
    const el = canvasRef.current
    if (!el) return
    const r = el.getBoundingClientRect()
    setFit(Math.min((r.width - 48) / media.w, (r.height - 32) / media.h, 2))
  }, [media.w, media.h])

  useEffect(() => {
    computeFit()
    window.addEventListener('resize', computeFit)
    return () => window.removeEventListener('resize', computeFit)
  }, [computeFit])

  useEffect(() => {
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === '+' || e.key === '=') setZoom((z) => Math.min(z * 1.25, 6))
      if (e.key === '-') setZoom((z) => Math.max(z / 1.25, 1))
      if (e.key === '0') {
        setZoom(1)
        setPan({ x: 0, y: 0 })
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  useEffect(() => {
    if (zoom === 1) setPan({ x: 0, y: 0 })
  }, [zoom])

  const scale = fit * zoom

  return (
    <motion.div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={t(media.alt)}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="lightbox-head">
        <p>{t(media.alt)}</p>
        <button className="rail-btn icon-only" onClick={() => setZoom((z) => Math.max(z / 1.25, 1))} aria-label={t({ ar: 'تصغير', en: 'Zoom out' })}>
          <IconZoomOut />
        </button>
        <span className="mono" style={{ fontSize: 13, minWidth: 48, textAlign: 'center' }}>
          {Math.round(zoom * 100)}%
        </span>
        <button className="rail-btn icon-only" onClick={() => setZoom((z) => Math.min(z * 1.25, 6))} aria-label={t({ ar: 'تكبير', en: 'Zoom in' })}>
          <IconZoomIn />
        </button>
        <button ref={closeRef} className="rail-btn" onClick={onClose}>
          <IconClose />
          <span>{t({ ar: 'إغلاق', en: 'Close' })}</span>
        </button>
      </div>
      <div
        ref={canvasRef}
        className={`lightbox-canvas ${dragging ? 'is-dragging' : ''}`}
        onClick={(e) => {
          if (e.target === e.currentTarget && zoom === 1) onClose()
        }}
        onWheel={(e) => setZoom((z) => Math.min(Math.max(z * (e.deltaY < 0 ? 1.12 : 1 / 1.12), 1), 6))}
        onDoubleClick={() => setZoom((z) => (z > 1 ? 1 : 2.2))}
        onPointerDown={(e) => {
          if (zoom === 1) return
          ;(e.target as HTMLElement).setPointerCapture?.(e.pointerId)
          drag.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y }
          setDragging(true)
        }}
        onPointerMove={(e) => {
          if (!drag.current) return
          setPan({ x: drag.current.px + e.clientX - drag.current.x, y: drag.current.py + e.clientY - drag.current.y })
        }}
        onPointerUp={() => {
          drag.current = null
          setDragging(false)
        }}
      >
        <motion.img
          src={`/media/full/${media.file}.webp`}
          alt={t(media.alt)}
          width={media.w}
          height={media.h}
          draggable={false}
          initial={{ scale: scale * 0.94, opacity: 0 }}
          animate={{ scale, opacity: 1, x: `calc(-50% + ${pan.x}px)`, y: `calc(-50% + ${pan.y}px)` }}
          transition={dragging ? { duration: 0 } : { duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          style={{ width: media.w, height: media.h, transformOrigin: 'center' }}
        />
      </div>
    </motion.div>
  )
}
