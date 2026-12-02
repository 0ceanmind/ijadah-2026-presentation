import { useLayoutEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import type { ImageMedia, MaterialMedia, Media, Net, VideoMedia } from '../data/types'
import { useDeck } from '../deck/DeckContext'
import { useLang } from '../i18n'
import { VideoPlayer } from './VideoPlayer'
import { IconCircuit, IconDoc, IconSlides, IconZoomIn } from './Icons'

type Box = { w: number; h: number }

const LABEL_H = 30 // refdes tag row above each frame
const GAP = 22

/**
 * Fits 1-3 media items into the available box at equal height (row) or equal width (column),
 * whichever shows more pixels. Materials are fixed-size cards and always sit in a row.
 */
function layout(items: (ImageMedia | VideoMedia)[], box: Box): { dir: 'row' | 'col'; sizes: Box[] } {
  const asp = items.map((m) => m.w / m.h)
  const n = items.length
  // never upscale a small screenshot more than 1.5x its own pixels
  const cap = (sizes: Box[]) => {
    const k = Math.min(1, ...items.map((m, i) => (m.w * 1.5) / sizes[i].w))
    return sizes.map((z) => ({ w: z.w * k, h: z.h * k }))
  }
  const H = box.h - LABEL_H
  const hRow = Math.min(H, (box.w - GAP * (n - 1)) / asp.reduce((a, b) => a + b, 0))
  const rowArea = asp.reduce((a, r) => a + hRow * hRow * r, 0)
  const wCol = Math.min(box.w, (H - (GAP + LABEL_H) * (n - 1)) / asp.reduce((a, r) => a + 1 / r, 0))
  const colArea = asp.reduce((a, r) => a + (wCol * wCol) / r, 0)
  if (n > 1 && colArea > rowArea * 1.15) return { dir: 'col', sizes: cap(asp.map((r) => ({ w: wCol, h: wCol / r }))) }
  return { dir: 'row', sizes: cap(asp.map((r) => ({ w: hRow * r, h: hRow }))) }
}

const tag = (m: Media, i: number) => (m.kind === 'video' ? `VID${i + 1}` : m.kind === 'image' ? `IMG${i + 1}` : `DOC${i + 1}`)

export function MediaGallery({ media, shown, net }: { media: Media[]; shown: number; net: Net }) {
  const { browse } = useDeck()
  const ref = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState<Box | null>(null)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => setBox({ w: el.clientWidth, h: el.clientHeight })
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const visual = media.filter((m): m is ImageMedia | VideoMedia => m.kind !== 'material')
  const materials = media.length - visual.length
  // material cards are fixed width: give the photos what is left of the row
  const MAT_W = Math.min(380, box ? box.w : 380)
  const room = box ? { w: box.w - materials * (MAT_W + GAP), h: box.h } : null
  const L = room && visual.length && room.w > 120 ? layout(visual, room) : null
  let vi = 0

  return (
    <div ref={ref} className={`media-gallery ${L?.dir === 'col' ? 'is-col' : 'is-row'} ${browse ? 'is-flow' : ''}`} style={{ ['--net' as string]: `var(--net-${net})` }}>
      {(box || browse) &&
        media.map((m, i) => {
          const on = i < shown
          const size = m.kind !== 'material' && L && !browse ? L.sizes[vi++] : undefined
          return (
            <motion.figure
              key={m.id}
              className={`media-item kind-${m.kind}`}
              initial={false}
              animate={{ opacity: on ? 1 : 0, y: on ? 0 : 18, scale: on ? 1 : 0.98 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              aria-hidden={!on}
            >
              <figcaption className="media-tag">
                <span className="tp-ring" aria-hidden />
                <span className="mono">{tag(m, i)}</span>
              </figcaption>
              {m.kind === 'image' && <ImageFrame media={m} size={size} />}
              {m.kind === 'video' && (
                <div className="frame frame-video">
                  <VideoPlayer media={m} width={size?.w} height={size?.h} />
                </div>
              )}
              {m.kind === 'material' && <MaterialCard media={m} />}
            </motion.figure>
          )
        })}
    </div>
  )
}

function ImageFrame({ media, size }: { media: ImageMedia; size?: Box }) {
  const { t } = useLang()
  const { openImage } = useDeck()
  return (
    <button
      className="frame frame-image"
      onClick={() => openImage(media)}
      style={size ? { width: size.w, height: size.h } : { aspectRatio: `${media.w} / ${media.h}` }}
      aria-label={`${t(media.alt)}. ${t({ ar: 'اضغط للتكبير', en: 'Open full size' })}`}
    >
      <img src={`/media/img/${media.file}.webp`} alt={t(media.alt)} loading="lazy" decoding="async" width={media.w} height={media.h} />
      <span className="frame-zoom" aria-hidden>
        <IconZoomIn size={20} />
      </span>
    </button>
  )
}

const materialArt: Record<MaterialMedia['material'], { img: string; icon: typeof IconDoc }> = {
  memory: { img: '/media/memory/image8.webp', icon: IconSlides },
  jfet: { img: '/media/jfet/image2.webp', icon: IconDoc },
  logisim: { img: '/media/img/image9.webp', icon: IconCircuit },
}

export function MaterialCard({ media }: { media: MaterialMedia }) {
  const { t } = useLang()
  const { openMaterial } = useDeck()
  const art = materialArt[media.material]
  const Icon = art.icon
  return (
    <button className="material-card" onClick={() => openMaterial(media.material)}>
      <span className="mc-art">
        <img src={art.img} alt="" loading="lazy" />
      </span>
      <span className="mc-body">
        <span className="mc-icon" aria-hidden>
          <Icon size={22} />
        </span>
        <span className="mc-title">{t(media.title)}</span>
        <span className="mc-sub">{t(media.subtitle)}</span>
        <span className="mc-open">{t({ ar: 'فتح المادة', en: 'Open material' })}</span>
      </span>
    </button>
  )
}
