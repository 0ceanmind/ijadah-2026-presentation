import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { slides, slideIndex, stepCount } from '../data/slides'
import type { ImageMedia, MaterialMedia } from '../data/types'
import { useLang } from '../i18n'
import { DeckContext, type DeckCtx } from './DeckContext'
import { useReducedMotion, useStage } from './useStage'
import { TopRail, BottomRail } from '../ui/Rails'
import { Lightbox } from '../ui/Lightbox'
import { Overlay } from '../ui/Overlay'
import { SlideView } from '../slides/SlideView'

const MemoryDeck = lazy(() => import('../remakes/memory/MemoryDeck'))
const JfetSheet = lazy(() => import('../remakes/jfet/JfetSheet'))
const LogicLab = lazy(() => import('../remakes/logic/LogicLab'))

const materialTitle = {
  memory: { ar: 'عرض ذاكرة الحاسوب', en: 'Computer Memory' },
  jfet: { ar: 'ملخص ترانزستور تأثير المجال JFET', en: 'JFET summary sheet' },
  logisim: { ar: 'محاكاة الدائرة المنطقية', en: 'Logic circuit simulation' },
}

function parseHash(): { index: number; step: number } {
  const m = location.hash.match(/^#\/([\w-]+)(?:\/(\d+))?/)
  if (!m) return { index: 0, step: 0 }
  const i = slideIndex(m[1])
  if (i < 0) return { index: 0, step: 0 }
  const max = stepCount(slides[i]) - 1
  return { index: i, step: Math.min(Number(m[2] ?? 0), max) }
}

export function Deck() {
  const { dir, t } = useLang()
  const { scale, browse } = useStage()
  const reducedMotion = useReducedMotion()
  const [{ index, step }, setPos] = useState(parseHash)
  const [direction, setDirection] = useState<1 | -1>(1)
  const [material, setMaterial] = useState<MaterialMedia['material'] | null>(null)
  const [image, setImage] = useState<ImageMedia | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  const slide = slides[index]
  const maxStep = stepCount(slide) - 1

  // keep URL in sync so any slide/step can be linked
  useEffect(() => {
    const h = `#/${slide.id}${step ? `/${step}` : ''}`
    if (location.hash !== h) history.replaceState(null, '', h)
  }, [slide.id, step])

  useEffect(() => {
    const on = () => setPos(parseHash())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 })
  }, [index])

  const go = useCallback((target: number | string, s = 0) => {
    const i = typeof target === 'string' ? slideIndex(target) : target
    if (i < 0 || i >= slides.length) return
    setPos((p) => {
      setDirection(i >= p.index ? 1 : -1)
      return { index: i, step: Math.min(s, stepCount(slides[i]) - 1) }
    })
  }, [])

  const next = useCallback(() => {
    setPos((p) => {
      const max = stepCount(slides[p.index]) - 1
      if (!browse && p.step < max) return { index: p.index, step: p.step + 1 }
      if (p.index < slides.length - 1) {
        setDirection(1)
        return { index: p.index + 1, step: 0 }
      }
      return p
    })
  }, [browse])

  const prev = useCallback(() => {
    setPos((p) => {
      if (!browse && p.step > 0) return { index: p.index, step: p.step - 1 }
      if (p.index > 0) {
        setDirection(-1)
        const i = p.index - 1
        return { index: i, step: browse ? 0 : stepCount(slides[i]) - 1 }
      }
      return p
    })
  }, [browse])

  const overlayOpen = material !== null || image !== null

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (overlayOpen) return
      if (e.altKey || e.ctrlKey || e.metaKey) return
      const tag = (e.target as HTMLElement)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') return
      const fwd = dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight'
      const back = dir === 'rtl' ? 'ArrowRight' : 'ArrowLeft'
      if ([fwd, 'PageDown', ' ', 'Enter'].includes(e.key) || (!browse && e.key === 'ArrowDown')) {
        if (e.key === 'Enter' && (e.target as HTMLElement)?.closest('button,a')) return
        e.preventDefault()
        next()
      } else if ([back, 'PageUp', 'Backspace'].includes(e.key) || (!browse && e.key === 'ArrowUp')) {
        e.preventDefault()
        prev()
      } else if (e.key === 'Home') go(0)
      else if (e.key === 'End') go(slides.length - 1)
      else if (e.key.toLowerCase() === 'm') go('board', stepCount(slides[1]) - 1)
      else if (e.key.toLowerCase() === 'f') toggleFullscreen()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [dir, next, prev, go, overlayOpen, browse])

  // swipe on touch screens
  useEffect(() => {
    let x0 = 0
    let y0 = 0
    const start = (e: TouchEvent) => {
      x0 = e.touches[0].clientX
      y0 = e.touches[0].clientY
    }
    const end = (e: TouchEvent) => {
      if (overlayOpen) return
      const dx = e.changedTouches[0].clientX - x0
      const dy = e.changedTouches[0].clientY - y0
      if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 1.6) return
      const forward = dir === 'rtl' ? dx > 0 : dx < 0
      if (forward) next()
      else prev()
    }
    window.addEventListener('touchstart', start, { passive: true })
    window.addEventListener('touchend', end, { passive: true })
    return () => {
      window.removeEventListener('touchstart', start)
      window.removeEventListener('touchend', end)
    }
  }, [dir, next, prev, overlayOpen])

  const ctx = useMemo<DeckCtx>(
    () => ({
      index,
      step,
      browse,
      reducedMotion,
      go,
      next,
      prev,
      openMaterial: setMaterial,
      openImage: setImage,
    }),
    [index, step, browse, reducedMotion, go, next, prev],
  )

  // Direction of travel in screen space: forward moves toward the reading end.
  const sign = (dir === 'rtl' ? -1 : 1) * direction
  const variants = {
    enter: { opacity: 0, x: reducedMotion ? 0 : sign * 60, filter: reducedMotion ? 'none' : 'blur(6px)' },
    center: { opacity: 1, x: 0, filter: 'blur(0px)' },
    exit: { opacity: 0, x: reducedMotion ? 0 : -sign * 40, filter: reducedMotion ? 'none' : 'blur(4px)' },
  }

  const stageStyle = browse
    ? undefined
    : ({ transform: `translate(-50%, -50%) scale(${scale})` } as React.CSSProperties)

  return (
    <DeckContext.Provider value={ctx}>
      <div className={`viewport ${browse ? 'is-browse' : 'is-stage'}`}>
        <div className="stage board-ground" style={stageStyle}>
          <span className="mount-hole mh-a" aria-hidden />
          <span className="mount-hole mh-b" aria-hidden />
          <span className="mount-hole mh-c" aria-hidden />
          <span className="mount-hole mh-d" aria-hidden />
          <TopRail slide={slide} />
          <main className="slide-area" ref={scrollRef} aria-live="polite">
            <AnimatePresence mode="wait" custom={sign} initial={false}>
              <motion.div
                key={slide.id}
                className={`slide slide-${slide.type}`}
                variants={variants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: reducedMotion ? 0 : 0.45, ease: [0.16, 1, 0.3, 1] }}
              >
                <SlideView slide={slide} maxStep={maxStep} />
              </motion.div>
            </AnimatePresence>
          </main>
          <BottomRail />
        </div>
      </div>

      <AnimatePresence>
        {material && (
          <Overlay key={material} title={t(materialTitle[material])} onClose={() => setMaterial(null)}>
            <Suspense fallback={<div className="overlay-loading" />}>
              {material === 'memory' && <MemoryDeck onClose={() => setMaterial(null)} />}
              {material === 'jfet' && <JfetSheet onClose={() => setMaterial(null)} />}
              {material === 'logisim' && <LogicLab onClose={() => setMaterial(null)} />}
            </Suspense>
          </Overlay>
        )}
      </AnimatePresence>
      <AnimatePresence>{image && <Lightbox key={image.id} media={image} onClose={() => setImage(null)} />}</AnimatePresence>
    </DeckContext.Provider>
  )
}

export function toggleFullscreen() {
  if (document.fullscreenElement) document.exitFullscreen()
  else document.documentElement.requestFullscreen?.()
}
