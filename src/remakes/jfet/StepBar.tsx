import { useLang } from '../../i18n'
import { IconChevron } from '../../ui/Icons'

/** Presenter step controls shared by the bias sections and the transfer-curve aid. */
export function StepBar({ step, total, onStep }: { step: number; total: number; onStep: (n: number) => void }) {
  const { t, dir } = useLang()
  const done = step >= total
  return (
    <div className="jf-stepbar" dir={dir}>
      <div className="nav-btns">
        <button className="nav-btn is-prev" onClick={() => onStep(step - 1)} disabled={step <= 0} aria-label={t({ ar: 'الخطوة السابقة', en: 'Previous step' })}>
          <IconChevron />
        </button>
        <button className="nav-btn is-next" onClick={() => onStep(step + 1)} disabled={done} aria-label={t({ ar: 'الخطوة التالية', en: 'Next step' })}>
          <IconChevron className="flip" />
        </button>
      </div>
      <div className="jf-stepinfo">
        <span className="jf-stepcount">
          {t({ ar: 'الخطوة', en: 'Step' })} <bdi className="mono">{step}</bdi> {t({ ar: 'من', en: 'of' })} <bdi className="mono">{total}</bdi>
        </span>
        <span className="jf-meter" aria-hidden="true">
          {Array.from({ length: total }, (_, i) => (
            <i key={i} className={i < step ? 'is-on' : ''} />
          ))}
        </span>
      </div>
      <button className="jf-chip" onClick={() => onStep(done ? 0 : total)}>
        {done ? t({ ar: 'إعادة', en: 'Reset' }) : t({ ar: 'عرض الكل', en: 'Show all' })}
      </button>
    </div>
  )
}
