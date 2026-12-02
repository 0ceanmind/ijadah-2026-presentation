import { Component, lazy, Suspense, useState, type ReactNode } from 'react'
import { motion } from 'motion/react'
import { meta } from '../data/slides'
import { useDeck } from '../deck/DeckContext'
import { useLang } from '../i18n'
import { Chip } from '../ui/Chip'

const Board3D = lazy(() => import('./Board3D'))

class GLBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    // software renderers (blocklisted GPUs) fail this and get the flat board instead
    const opts = { failIfMajorPerformanceCaveat: true }
    return !!(c.getContext('webgl2', opts) || c.getContext('webgl', opts))
  } catch {
    return false
  }
}

const ease = [0.16, 1, 0.3, 1] as const

function FlatBoard() {
  return (
    <div className="cover-flat" aria-hidden>
      {(['U1', 'U2', 'U3', 'U4'] as const).map((c, i) => (
        <Chip key={c} code={c} net={(i + 1) as 1 | 2 | 3 | 4} size={110} />
      ))}
    </div>
  )
}

export default function CoverSlide() {
  const { t } = useLang()
  const { next, reducedMotion, browse } = useDeck()
  const [glFailed, setGlFailed] = useState(false)
  const [gl] = useState(() => !browse && hasWebGL())
  return (
    <div className="cover-slide">
      <section className="cover-text">
        <motion.h1
          className="cover-title"
          initial={{ opacity: 0, y: 24, filter: 'blur(8px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 0.9, delay: reducedMotion ? 0 : 0.5, ease }}
        >
          {t(meta.title)}
        </motion.h1>
        <motion.div
          className="cover-byline"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: reducedMotion ? 0 : 1.1, ease }}
        >
          <p className="cover-name">{t(meta.preparedBy)}</p>
          <p className="cover-dept">{t(meta.department)}</p>
        </motion.div>
        <motion.button
          className="start-pad"
          onClick={next}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: reducedMotion ? 0 : 3.6, ease }}
        >
          <span className="sp-dot" aria-hidden />
          <span>{t({ ar: 'ابدأ العرض', en: 'Start the presentation' })}</span>
        </motion.button>
        <motion.p
          className="cover-hint"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: reducedMotion ? 0 : 3.9 }}
        >
          {browse
            ? t({ ar: 'اسحب أو استخدم الأزرار للتنقل بين الشرائح', en: 'Swipe or use the buttons to move between slides' })
            : t({ ar: 'للتنقل: الأسهم أو المسافة، والحرف M لفتح لوحة الأهداف', en: 'To navigate: arrow keys or space, and M opens the goals board' })}
        </motion.p>
      </section>
      <div className="cover-board">
        {gl && !glFailed ? (
          <GLBoundary fallback={<FlatBoard />}>
            <Suspense fallback={null}>
              <Board3D reduced={reducedMotion} onFailed={() => setGlFailed(true)} />
            </Suspense>
          </GLBoundary>
        ) : (
          <FlatBoard />
        )}
      </div>
    </div>
  )
}
