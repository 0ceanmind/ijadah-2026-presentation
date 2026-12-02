import { slides, netNames, stepCount } from '../data/slides'
import type { Net, Slide } from '../data/types'
import { useDeck } from '../deck/DeckContext'
import { toggleFullscreen } from '../deck/Deck'
import { pad2, useLang, type L } from '../i18n'
import { IconBoard, IconChevron, IconFullscreen } from './Icons'

export const netVar = (n: Net) => `var(--net-${n})`

const label = (s: Slide): { code: string; net?: Net; text: L } => {
  switch (s.type) {
    case 'cover':
      return { code: 'J1', text: { ar: 'إجادة 2026', en: 'Ijadah 2026' } }
    case 'map':
      return { code: 'PCB', text: { ar: 'لوحة الأهداف', en: 'Goals board' } }
    case 'closing':
      return { code: 'PWR', text: { ar: 'الختام', en: 'Closing' } }
    case 'goal':
      return { code: s.code, net: s.net, text: netNames[s.net] }
    case 'evidence':
      return { code: s.code, net: s.net, text: { ar: `شواهد ${netNames[s.net].ar}`, en: `${netNames[s.net].en} evidence` } }
  }
}

export function TopRail({ slide }: { slide: Slide }) {
  const { t, lang, setLang } = useLang()
  const { go, index, browse } = useDeck()
  const l = label(slide)
  return (
    <header className="rail-top">
      <div className="rail-ref">
        <span className="refdes">{l.code}</span>
        {l.net && <span className="net-dot" style={{ background: netVar(l.net) }} aria-hidden />}
        <span className="rail-ref-text">{t(l.text)}</span>
      </div>
      <span className="logo-plate">
        <img
          src="/media/logo.png"
          alt={t({
            ar: 'شعارات رؤية عمان 2040 والكلية المهنية بشناص ووزارة العمل',
            en: 'Oman Vision 2040, Shinas Vocational College and Ministry of Labour logos',
          })}
        />
      </span>
      <div className="rail-actions">
        <button
          className={`rail-btn ${index === 1 ? 'is-on' : ''}`}
          onClick={() => go('board', stepCount(slides[1]) - 1)}
          aria-label={t({ ar: 'لوحة الأهداف', en: 'Goals board' })}
          title={t({ ar: 'لوحة الأهداف (M)', en: 'Goals board (M)' })}
        >
          <IconBoard />
          <span className="btn-text">{t({ ar: 'اللوحة', en: 'Board' })}</span>
        </button>
        <button
          className="rail-btn"
          onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
          lang={lang === 'ar' ? 'en' : 'ar'}
          aria-label={lang === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'}
        >
          <span className="lang-label">{lang === 'ar' ? 'English' : 'العربية'}</span>
        </button>
        {!browse && (
          <button
            className="rail-btn icon-only"
            onClick={toggleFullscreen}
            aria-label={t({ ar: 'ملء الشاشة', en: 'Full screen' })}
            title={t({ ar: 'ملء الشاشة (F)', en: 'Full screen (F)' })}
          >
            <IconFullscreen />
          </button>
        )}
      </div>
    </header>
  )
}

export function BottomRail() {
  const { t } = useLang()
  const { index, step, go, next, prev, browse } = useDeck()
  const s = slides[index]
  const net = s.type === 'goal' || s.type === 'evidence' ? s.net : null
  const pct = (index / (slides.length - 1)) * 100
  const atEnd = index === slides.length - 1 && (browse || step === stepCount(s) - 1)
  const atStart = index === 0 && step === 0
  return (
    <footer className="rail-bottom" style={net ? ({ '--net-glow': `color-mix(in srgb, ${netVar(net)} 30%, transparent)` } as React.CSSProperties) : undefined}>
      <div className="counter" aria-live="off">
        <b>{pad2(index + 1)}</b> / {pad2(slides.length)}
      </div>
      <nav className="progress-trace" aria-label={t({ ar: 'الشرائح', en: 'Slides' })}>
        <span className="pt-line" aria-hidden />
        <span
          className="pt-lit"
          aria-hidden
          style={{ width: `calc(${pct}% - ${(pct / 100) * 14}px)`, background: net ? netVar(net) : 'var(--gold)' }}
        />
        {slides.map((sl, i) => {
          const l = label(sl)
          return (
            <button
              key={sl.id}
              className={`pt-pad ${i < index ? 'is-past' : ''} ${i === index ? 'is-current' : ''}`}
              onClick={() => go(i)}
              aria-label={`${pad2(i + 1)} ${t(l.text)}`}
              aria-current={i === index ? 'step' : undefined}
            >
              <span className="pt-tip">
                {pad2(i + 1)} {t(l.text)}
              </span>
            </button>
          )
        })}
      </nav>
      <div className="nav-btns">
        <button className="nav-btn is-prev" onClick={prev} disabled={atStart} aria-label={t({ ar: 'السابق', en: 'Previous' })}>
          <IconChevron />
        </button>
        <button className="nav-btn is-next" onClick={next} disabled={atEnd} aria-label={t({ ar: 'التالي', en: 'Next' })}>
          <IconChevron className="flip" />
        </button>
      </div>
    </footer>
  )
}
