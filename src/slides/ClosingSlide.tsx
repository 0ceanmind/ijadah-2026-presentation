import { motion } from 'motion/react'
import { meta, netNames, slides } from '../data/slides'
import type { Slide } from '../data/types'
import { useDeck, useStep } from '../deck/DeckContext'
import { useLang } from '../i18n'
import { Chip } from '../ui/Chip'

type GoalData = Extract<Slide, { type: 'goal' }>
const goals = slides.filter((s): s is GoalData => s.type === 'goal')
const ease = [0.16, 1, 0.3, 1] as const

export function ClosingSlide({ maxStep }: { maxStep: number }) {
  const { t } = useLang()
  const { go } = useDeck()
  const step = useStep(maxStep)
  const total = goals.reduce((a, g) => a + g.items.length, 0)
  return (
    <div className={`closing-slide ${step > 0 ? 'is-on' : ''}`}>
      <div className="closing-chips">
        {goals.map((g, i) => (
          <motion.button
            key={g.id}
            className="closing-chip"
            style={{ ['--net' as string]: `var(--net-${g.net})` }}
            onClick={() => go(g.id, g.items.length)}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 * i, ease }}
          >
            <Chip code={g.code} net={g.net} size={84} pins={4} lit />
            <span className="cc-name">{t(netNames[g.net])}</span>
            <span className="cc-count tnum">{g.items.length}</span>
          </motion.button>
        ))}
      </div>
      <svg className="closing-bus" viewBox="0 0 1200 40" preserveAspectRatio="none" aria-hidden>
        <line x1={20} y1={20} x2={1180} y2={20} className="trace" />
        <motion.line
          x1={20}
          y1={20}
          x2={1180}
          y2={20}
          className="trace-lit gold"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.4, delay: 0.4, ease: [0.65, 0, 0.35, 1] }}
        />
      </svg>
      <p className="closing-total">
        {t({ ar: `${total} إنجازًا عبر ثلاثة أهداف ومهام إدارية وإضافية`, en: `${total} achievements across three goals and administrative work` })}
      </p>
      <motion.div
        className="closing-thanks"
        initial={false}
        animate={{ opacity: step > 0 ? 1 : 0, y: step > 0 ? 0 : 16 }}
        transition={{ duration: 0.7, ease }}
      >
        <h1>{t({ ar: 'شكرًا لحسن استماعكم', en: 'Thank you for your attention' })}</h1>
        <p className="closing-name">{t(meta.preparedBy)}</p>
        <p className="closing-dept">{t(meta.department)}</p>
      </motion.div>
    </div>
  )
}
