import { motion } from 'motion/react'
import type { Probe, Slide } from '../data/types'
import { useDeck, useStep } from '../deck/DeckContext'
import { useLang } from '../i18n'
import { PadDot } from '../ui/Chip'
import { MediaGallery } from '../ui/MediaGallery'
import { IconExternal } from '../ui/Icons'

type EvidenceData = Extract<Slide, { type: 'evidence' }>

const ease = [0.16, 1, 0.3, 1] as const

function AchievementLink({ slide, n }: { slide: EvidenceData; n: number }) {
  const { t } = useLang()
  const { go } = useDeck()
  return (
    <button
      className="ach-link"
      onClick={() => go(`goal-${slide.net}`, n)}
      aria-label={t({ ar: `العودة إلى الإنجاز رقم ${n}`, en: `Back to achievement no. ${n}` })}
    >
      <PadDot net={slide.net} lit size={16} />
      <span>{t({ ar: `الإنجاز ${n}`, en: `Achievement ${n}` })}</span>
    </button>
  )
}

function ProbeText({ probe, compact }: { probe: Probe; compact?: boolean }) {
  const { t } = useLang()
  return (
    <>
      <h2 className={`probe-label ${compact ? 'is-compact' : ''}`}>{t(probe.label)}</h2>
      <p className="probe-text">{t(probe.text)}</p>
      {probe.date && <p className="probe-date">{t(probe.date)}</p>}
      {probe.link && (
        <a className="probe-link" href={probe.link.href} target="_blank" rel="noreferrer" dir="ltr">
          <span>{probe.link.text}</span>
          <IconExternal size={16} />
        </a>
      )}
    </>
  )
}

export function EvidenceSlide({ slide, maxStep }: { slide: EvidenceData; maxStep: number }) {
  const { t } = useLang()
  const step = useStep(maxStep)
  const style = { ['--net' as string]: `var(--net-${slide.net})` }

  if (slide.probes.length === 1) {
    const probe = slide.probes[0]
    return (
      <div className="ev-slide ev-single" style={style}>
        <motion.section
          className="ev-claim"
          initial={{ opacity: 0, x: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, ease }}
        >
          {slide.heading && <p className="ev-heading">{t(slide.heading)}</p>}
          <ProbeText probe={probe} />
          <div className="tp-row">
            <AchievementLink slide={slide} n={probe.achievement} />
            <span className="tp-tag">
              <span className="tp-ring" aria-hidden />
              <span className="mono">{slide.code}</span>
            </span>
          </div>
        </motion.section>
        <div className="ev-wire" aria-hidden>
          <span className="wire-pad" />
          <span className="wire-line" />
          <span className="wire-pad" />
        </div>
        <section className="ev-media" aria-label={t({ ar: 'الشواهد', en: 'Evidence' })}>
          <MediaGallery media={probe.media} shown={step} net={slide.net} />
        </section>
      </div>
    )
  }

  // several probes side by side (pptx slides 2 and 5)
  return (
    <div className={`ev-slide ev-multi cols-${slide.probes.length}`} style={style}>
      {slide.heading && (
        <div className="ev-multi-head">
          <span className="tp-tag">
            <span className="tp-ring" aria-hidden />
            <span className="mono">{slide.code}</span>
          </span>
          <h1 className="ev-multi-title">{t(slide.heading)}</h1>
        </div>
      )}
      <div className="ev-cols">
        {slide.probes.map((p, i) => {
          const on = i < step
          return (
            <motion.section
              key={i}
              className={`ev-col ${on ? 'is-on' : ''}`}
              initial={false}
              animate={{ opacity: on ? 1 : 0.38 }}
              transition={{ duration: 0.5, ease }}
            >
              <h2 className="probe-label is-compact">{t(p.label)}</h2>
              <motion.div
                className="ev-col-body"
                initial={false}
                animate={{ opacity: on ? 1 : 0, y: on ? 0 : 10 }}
                transition={{ duration: 0.5, delay: on ? 0.1 : 0, ease }}
                aria-hidden={!on}
              >
                <p className="probe-text">{t(p.text)}</p>
                {p.date && <p className="probe-date">{t(p.date)}</p>}
              </motion.div>
              <div className="tp-row">
                <AchievementLink slide={slide} n={p.achievement} />
                {!slide.heading && (
                  <span className="tp-tag">
                    <span className="tp-ring" aria-hidden />
                    <span className="mono">
                      {slide.code}.{i + 1}
                    </span>
                  </span>
                )}
              </div>
              <div className="ev-col-media">
                <MediaGallery media={p.media} shown={on ? p.media.length : 0} net={slide.net} />
              </div>
            </motion.section>
          )
        })}
      </div>
    </div>
  )
}
