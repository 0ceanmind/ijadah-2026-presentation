import { motion } from 'motion/react'
import type { Slide } from '../data/types'
import { useStep } from '../deck/DeckContext'
import { useLang } from '../i18n'
import { Chip } from '../ui/Chip'
import { GoalNet } from '../ui/GoalNet'

type GoalData = Extract<Slide, { type: 'goal' }>

export function GoalSlide({ slide, maxStep }: { slide: GoalData; maxStep: number }) {
  const { t } = useLang()
  const step = useStep(maxStep)
  const isAdmin = slide.net === 4
  return (
    <div className="goal-slide" style={{ ['--net' as string]: `var(--net-${slide.net})` }}>
      <header className="goal-head">
        <motion.div
          className="goal-chip"
          initial={{ opacity: 0, y: -16, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <Chip code={slide.code} net={slide.net} size={104} pins={Math.max(slide.items.length, 3)} lit={step > 0} />
        </motion.div>
        <motion.div
          className="goal-titles"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.15 }}
        >
          <h1 className={`goal-title ${isAdmin ? 'is-short' : ''}`}>{t(slide.title)}</h1>
          {slide.classification && <p className="goal-class">{t(slide.classification)}</p>}
        </motion.div>
      </header>
      <GoalNet net={slide.net} items={slide.items} lit={step} evidence={slide.evidence} dense={slide.items.length > 6} />
    </div>
  )
}
