import { lazy, Suspense, type ReactNode } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { useLang } from '../../i18n'
import { deckDate, deckTitle, heading, items, pyramid, slideRaw, table, tree } from './data'
import { Bullets, EASE, Heading, useReveal } from './parts'
import { AccessMethods, BinaryExchange, FlashCompare, MagneticTrack, MemBlock, OpticalDisc, PowerCells, StorageDuo, TransferChain, TypeChips } from './visuals'
import { CompareTable, DdrBars, Pyramid, Tree } from './diagrams'

const Module3D = lazy(() => import('./Module3D'))

export type SlideDef = { n: number; label: string; steps: number; render: (step: number, onClose: () => void) => ReactNode }

const H = (n: number) => <Heading text={heading(n) ?? ''} />

function Split({ text, visual, wide }: { text: ReactNode; visual: ReactNode; wide?: boolean }) {
  return (
    <div className={`mm-split ${wide ? 'is-wide' : ''}`}>
      <div className="mm-split-text">{text}</div>
      <div className="mm-split-visual">{visual}</div>
    </div>
  )
}

function Photo({ n, w, h, shown, alt }: { n: number; w: number; h: number; shown: boolean; alt: string }) {
  const rv = useReveal()
  return (
    <motion.figure className="mm-photo" {...rv(shown, 0.1)} data-cur={shown ? '' : undefined}>
      <img src={`/media/memory/image${n}.webp`} width={w} height={h} alt={alt} loading="lazy" />
    </motion.figure>
  )
}

function TitleSlide() {
  const { t, dir } = useLang()
  const reduce = useReducedMotion()
  return (
    <div className="mm-title">
      <div className="mm-title-text">
        <motion.h3 className="mm-title-h" initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE }}>
          {deckTitle}
        </motion.h3>
        <svg className="mm-title-trace" viewBox="0 0 420 24" aria-hidden>
          <motion.path d="M4 18 H260 L274 6 H404" initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1, ease: EASE, delay: 0.3 }} />
          <circle cx="6" cy="18" r="5" className="pad-a" />
          <motion.circle cx="410" cy="6" r="5.5" initial={reduce ? false : { scale: 0 }} animate={{ scale: 1 }} transition={{ duration: 0.4, delay: 1.2 }} />
        </svg>
        <p className="mm-title-date">{deckDate}</p>
      </div>
      <div className="mm-title-3d">
        <div className="mm-3d-box">
          <Suspense fallback={null}>
            <Module3D reduce={!!reduce} />
          </Suspense>
        </div>
        <p className="mm-3d-hint" dir={dir}>
          {t({ ar: 'اسحب لتدوير الوحدة', en: 'Drag to rotate the module' })}
        </p>
      </div>
    </div>
  )
}

function ThanksSlide({ onClose }: { onClose: () => void }) {
  const { t, dir } = useLang()
  const reduce = useReducedMotion()
  const letters = 'THANKS'.split('')
  return (
    <div className="mm-thanks">
      <h3 className="mm-thanks-word" aria-label="THANKS">
        {letters.map((l, i) => (
          <motion.span
            key={i}
            aria-hidden
            initial={reduce ? false : { opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE, delay: 0.1 + i * 0.08 }}
          >
            {l}
          </motion.span>
        ))}
      </h3>
      <svg className="mm-thanks-trace" viewBox="0 0 800 40" preserveAspectRatio="xMidYMid meet" aria-hidden>
        <motion.path
          d="M20 30 H300 L320 10 H480 L500 30 H780"
          initial={reduce ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.2, ease: EASE, delay: 0.6 }}
        />
        <circle cx="20" cy="30" r="7" />
        <motion.circle cx="780" cy="30" r="7" initial={reduce ? false : { scale: 0 }} animate={{ scale: 1 }} transition={{ duration: 0.4, delay: 1.7 }} />
        {!reduce && (
          <motion.circle
            r="6"
            className="pulse"
            initial={{ cx: 20, cy: 30, opacity: 0 }}
            animate={{ cx: [20, 300, 320, 480, 500, 780], cy: [30, 30, 10, 10, 30, 30], opacity: [0, 1, 1, 1, 1, 0] }}
            transition={{ duration: 1.8, ease: 'linear', times: [0, 0.36, 0.4, 0.6, 0.64, 1], delay: 1.8 }}
          />
        )}
      </svg>
      <p className="mm-thanks-meta">
        {deckTitle}
        <span className="mm-thanks-sep" aria-hidden />
        <span className="mm-mono">{deckDate}</span>
      </p>
      <button className="mm-back" onClick={onClose} dir={dir}>
        {t({ ar: 'العودة إلى العرض', en: 'Back to the presentation' })}
      </button>
    </div>
  )
}

const pyr = pyramid()

export const SLIDES: SlideDef[] = [
  { n: 1, label: deckTitle, steps: 1, render: () => <TitleSlide /> },
  {
    n: 2,
    label: heading(2)!,
    steps: items(2).length,
    render: (s) => <Split text={<>{H(2)}<Bullets list={items(2)} step={s} /></>} visual={<MemBlock step={s} />} />,
  },
  {
    n: 3,
    label: heading(3)!,
    steps: 3,
    render: (s) => <Split text={<>{H(3)}<Bullets list={items(3)} step={s} /></>} visual={<BinaryExchange step={s} />} />,
  },
  {
    n: 4,
    label: heading(4)!,
    steps: 4,
    render: (s) => (
      <>
        {H(4)}
        <TransferChain step={s} />
      </>
    ),
  },
  {
    n: 5,
    label: heading(5)!,
    steps: 4,
    render: (s) => (
      <div className="mm-narrow">
        {H(5)}
        <Bullets list={items(5)} step={s} />
        <AccessMethods shown={s >= 3} />
      </div>
    ),
  },
  {
    n: 6,
    label: heading(6)!,
    steps: 3,
    render: (s) => <Split text={<>{H(6)}<Bullets list={items(6)} step={s} /></>} visual={<StorageDuo />} />,
  },
  {
    n: 7,
    label: heading(7)!,
    steps: 4,
    render: (s) => (
      <>
        {H(7)}
        <Bullets list={[{ text: slideRaw(7).bullets[0] }]} step={s} lead />
        <TypeChips names={slideRaw(7).subitems['0']} step={s} />
      </>
    ),
  },
  {
    n: 8,
    label: heading(8)!,
    steps: items(8).length,
    render: (s) => (
      <div className="mm-narrow">
        {H(8)}
        <Bullets list={items(8)} step={s} />
      </div>
    ),
  },
  {
    n: 9,
    label: heading(9)!,
    steps: items(9).length,
    render: (s) => <Split text={<>{H(9)}<Bullets list={items(9)} step={s} /></>} visual={<PowerCells name="RAM" volatile step={s} offAt={2} />} />,
  },
  {
    n: 10,
    label: heading(10)!,
    steps: items(10).length,
    render: (s) => <Split text={<>{H(10)}<Bullets list={items(10)} step={s} /></>} visual={<PowerCells name="ROM" volatile={false} step={s} offAt={1} />} />,
  },
  {
    n: 11,
    label: slideRaw(11).bullets[0],
    steps: 6,
    render: (s) => {
      const subs = slideRaw(11).subitems['0'].map((text) => ({ text, sub: true }))
      const hl = s >= 3 ? ['PROM', 'EPROM', 'EEPROM'][s - 3] : null
      const d = tree(11)
      return (
        <Split
          text={
            <>
              <Bullets list={[{ text: slideRaw(11).bullets[0] }]} step={s} lead />
              <Bullets list={subs} step={s} from={3} />
            </>
          }
          visual={
            <figure className="mm-tree-fig">
              <Tree root={d.root} level={Math.min(s, 2)} highlight={hl} minRow={440} />
              <figcaption>{d.caption}</figcaption>
            </figure>
          }
        />
      )
    },
  },
  {
    n: 12,
    label: heading(12)!,
    steps: items(12).length,
    render: (s) => (
      <div className="mm-narrow">
        {H(12)}
        <Bullets list={items(12)} step={s} />
      </div>
    ),
  },
  {
    n: 13,
    label: heading(13)!,
    steps: items(13).length,
    render: (s) => <Split text={<>{H(13)}<Bullets list={items(13)} step={s} /></>} visual={<MagneticTrack step={s} />} />,
  },
  {
    n: 14,
    label: heading(14)!,
    steps: items(14).length,
    render: (s) => (
      <Split
        text={<>{H(14)}<Bullets list={items(14)} step={s} /></>}
        visual={
          <div className="mm-stack">
            <OpticalDisc step={s} />
            <Photo n={29} w={284} h={178} shown={s >= 4} alt="CD, DVD, Blu-ray" />
          </div>
        }
      />
    ),
  },
  {
    n: 15,
    label: heading(15)!,
    steps: items(15).length,
    render: (s) => (
      <Split
        text={<>{H(15)}<Bullets list={items(15)} step={s} /></>}
        visual={
          <div className="mm-stack">
            <FlashCompare step={s} />
            <Photo n={31} w={275} h={183} shown={s >= 4} alt="Pen drives and memory cards" />
          </div>
        }
      />
    ),
  },
  {
    n: 16,
    label: heading(16)!,
    steps: 3 + pyr.levels_top_to_bottom.length + 1,
    render: (s) => {
      const L = pyr.levels_top_to_bottom.length
      return (
        <Split
          wide
          text={<>{H(16)}<Bullets list={items(16)} step={s} /></>}
          visual={
            <Pyramid
              levels={pyr.levels_top_to_bottom}
              axes={{ left: pyr.axes.left.label, right: pyr.axes.right.label }}
              shownLevels={Math.max(0, Math.min(L, s - 2))}
              axesOn={s >= 3 + L}
              curLevel={s >= 3 && s < 3 + L ? s - 3 : null}
            />
          }
        />
      )
    },
  },
  {
    n: 17,
    label: tree(17).root.label,
    steps: 4,
    render: (s) => <Tree root={tree(17).root} level={s} rootIsTitle />,
  },
  {
    n: 18,
    label: heading(18)!,
    steps: table(18).rows.length,
    render: (s) => (
      <>
        {H(18)}
        <CompareTable data={table(18)} step={s} />
      </>
    ),
  },
  {
    n: 19,
    label: heading(19)!,
    steps: table(19).rows.length,
    render: (s) => (
      <>
        {H(19)}
        <CompareTable data={table(19)} step={s} />
      </>
    ),
  },
  {
    n: 20,
    label: heading(20)!,
    steps: table(20).rows.length,
    render: (s) => (
      <>
        {H(20)}
        <div className="mm-ddr">
          <figure className="mm-ddr-table">
            <figcaption>{table(20).caption}</figcaption>
            <CompareTable data={table(20)} step={s} mono compact />
          </figure>
          <DdrBars data={table(20)} step={s} />
        </div>
      </>
    ),
  },
  { n: 21, label: 'THANKS', steps: 1, render: (_s, onClose) => <ThanksSlide onClose={onClose} /> },
]
