import { motion } from 'motion/react'
import { netNames, netShort, slides } from '../data/slides'
import type { Net, Slide } from '../data/types'
import { useDeck, useStep } from '../deck/DeckContext'
import { useLang } from '../i18n'
import { Chip } from '../ui/Chip'

type GoalData = Extract<Slide, { type: 'goal' }>
const goals = slides.filter((s): s is GoalData => s.type === 'goal')
const evidenceCount = (net: Net) => slides.filter((s) => s.type === 'evidence' && s.net === net).length

const ease = [0.16, 1, 0.3, 1] as const

/** One lane per goal: chip, name, then the net with a pad per achievement, ending on the Ijadah rail. */
function Lane({ g, lit, index }: { g: GoalData; lit: boolean; index: number }) {
  const { t } = useLang()
  const { go, reducedMotion } = useDeck()
  const n = g.items.length
  const ev = new Set(Object.keys(g.evidence).map(Number))
  const W = 600
  const padX = (i: number) => 40 + (i * (W - 80)) / Math.max(n - 1, 1)
  return (
    <motion.button
      className={`lane ${lit ? 'is-lit' : ''}`}
      style={{ ['--net' as string]: `var(--net-${g.net})` }}
      onClick={() => go(g.id)}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.08 * index, ease }}
      aria-label={t(g.title)}
    >
      <span className="lane-chip">
        <Chip code={g.code} net={g.net} size={76} pins={4} lit={lit} />
      </span>
      <span className="lane-name">
        <span className="lane-goal">{t(netNames[g.net])}</span>
        <span className="lane-short">{t(netShort[g.net])}</span>
      </span>
      <span className="lane-net">
        <span className="lane-trace" aria-hidden />
        <motion.span
          className="lane-lit"
          aria-hidden
          initial={false}
          animate={{ scaleX: lit ? 1 : 0, opacity: lit ? 1 : 0 }}
          transition={{ duration: reducedMotion ? 0 : 1.1, ease: [0.65, 0, 0.35, 1] }}
        />
        {Array.from({ length: n }, (_, i) => (
          <motion.span
            key={i}
            className={`lane-pad ${ev.has(i + 1) ? 'has-tp' : ''}`}
            style={{ insetInlineStart: `calc(${(padX(i) / W) * 100}% - 11px)` }}
            initial={false}
            animate={{ scale: lit ? [1, 1.35, 1] : 1 }}
            transition={{ duration: 0.45, delay: lit && !reducedMotion ? 0.15 + (i / n) * 0.9 : 0 }}
            data-lit={lit}
          />
        ))}
      </span>
      <span className="lane-stats">
        <span>
          {t({ ar: 'الإنجازات', en: 'Achievements' })} <b className="tnum">{n}</b>
        </span>
        {evidenceCount(g.net) > 0 && (
          <span>
            {t({ ar: 'شرائح الشواهد', en: 'Evidence slides' })} <b className="tnum">{evidenceCount(g.net)}</b>
          </span>
        )}
      </span>
    </motion.button>
  )
}

export function MapSlide({ maxStep }: { maxStep: number }) {
  const { t } = useLang()
  const step = useStep(maxStep)
  return (
    <div className="map-slide">
      <header className="map-head">
        <h1>{t({ ar: 'لوحة الأهداف', en: 'The goals board' })}</h1>
        <p>{t({ ar: 'ثلاثة أهداف وإنجازات إدارية وإضافية، لكل منها مسار يصل إنجازاته بشواهدها. اختر أي مسار للانتقال إليه.', en: 'Three goals plus administrative and additional work, each a net that connects its achievements to their evidence. Choose any net to go to it.' })}</p>
        <ul className="map-legend">
          <li>
            <span className="lg-pad" aria-hidden />
            {t({ ar: 'نقطة لكل إنجاز', en: 'One pad per achievement' })}
          </li>
          <li>
            <span className="lg-pad has-tp" aria-hidden />
            {t({ ar: 'إنجاز له شاهد موثق', en: 'Achievement with documented evidence' })}
          </li>
        </ul>
      </header>
      <div className="map-board">
        <div className="lanes">
          {goals.map((g, i) => (
            <Lane key={g.id} g={g} lit={step > i} index={i} />
          ))}
        </div>
        <div className={`ijadah-rail ${step >= goals.length ? 'is-lit' : ''}`} aria-hidden>
          <span className="rail-label mono">IJADAH 2026</span>
        </div>
      </div>
    </div>
  )
}
