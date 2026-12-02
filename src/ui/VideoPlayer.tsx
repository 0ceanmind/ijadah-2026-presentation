import { useEffect, useRef, useState } from 'react'
import type { VideoMedia } from '../data/types'
import { useLang } from '../i18n'
import { IconFullscreen, IconMute, IconPause, IconPlay, IconSound } from './Icons'

const fmt = (s: number) => {
  const m = Math.floor(s / 60)
  const r = Math.floor(s % 60)
  return `${m}:${String(r).padStart(2, '0')}`
}

/** Evidence video with board-styled controls: copper scrub trace, gold playhead. */
export function VideoPlayer({ media, width, height }: { media: VideoMedia; width?: number; height?: number }) {
  const { t } = useLang()
  const ref = useRef<HTMLVideoElement>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(false)
  const [time, setTime] = useState(0)
  const [dur, setDur] = useState(media.duration)
  const [started, setStarted] = useState(false)

  useEffect(() => {
    const v = ref.current
    if (!v) return
    const onTime = () => setTime(v.currentTime)
    const onMeta = () => setDur(v.duration || media.duration)
    const onPlay = () => {
      setPlaying(true)
      setStarted(true)
    }
    const onPause = () => setPlaying(false)
    v.addEventListener('timeupdate', onTime)
    v.addEventListener('loadedmetadata', onMeta)
    v.addEventListener('play', onPlay)
    v.addEventListener('pause', onPause)
    v.addEventListener('ended', onPause)
    return () => {
      v.removeEventListener('timeupdate', onTime)
      v.removeEventListener('loadedmetadata', onMeta)
      v.removeEventListener('play', onPlay)
      v.removeEventListener('pause', onPause)
      v.removeEventListener('ended', onPause)
    }
  }, [media.duration])

  const toggle = () => {
    const v = ref.current
    if (!v) return
    if (v.paused) void v.play()
    else v.pause()
  }

  const seek = (e: React.PointerEvent<HTMLDivElement>) => {
    const v = ref.current
    if (!v) return
    const r = e.currentTarget.getBoundingClientRect()
    let f = (e.clientX - r.left) / r.width
    if (getComputedStyle(e.currentTarget).direction === 'rtl') f = 1 - f
    v.currentTime = Math.min(Math.max(f, 0), 1) * dur
  }

  const pct = dur ? (time / dur) * 100 : 0

  return (
    <div
      ref={boxRef}
      className={`video-player ${playing ? 'is-playing' : ''} ${started ? 'is-started' : ''}`}
      style={width && height ? { width, height } : { aspectRatio: `${media.w} / ${media.h}` }}
    >
      <video
        ref={ref}
        src={`/media/video/${media.file}.mp4`}
        poster={`/media/video/${media.file}.jpg`}
        playsInline
        preload="metadata"
        muted={muted}
        onClick={toggle}
        aria-label={t(media.alt)}
      />
      {!playing && (
        <button className="vp-big" onClick={toggle} aria-label={t({ ar: 'تشغيل المقطع', en: 'Play video' })}>
          <IconPlay size={30} />
        </button>
      )}
      <div className="vp-bar" dir="ltr">
        <div
          className="vp-track"
          role="slider"
          aria-label={t({ ar: 'موضع التشغيل', en: 'Playback position' })}
          aria-valuemin={0}
          aria-valuemax={Math.round(dur)}
          aria-valuenow={Math.round(time)}
          tabIndex={0}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId)
            seek(e)
          }}
          onPointerMove={(e) => {
            if (e.buttons) seek(e)
          }}
          onKeyDown={(e) => {
            const v = ref.current
            if (!v) return
            if (e.key === 'ArrowRight') {
              e.stopPropagation()
              v.currentTime = Math.min(v.currentTime + 5, dur)
            }
            if (e.key === 'ArrowLeft') {
              e.stopPropagation()
              v.currentTime = Math.max(v.currentTime - 5, 0)
            }
          }}
        >
          <span className="vp-rail" />
          <span className="vp-fill" style={{ width: `${pct}%` }} />
          <span className="vp-head" style={{ left: `${pct}%` }} />
        </div>
        <div className="vp-controls">
        <button className="vp-btn" onClick={toggle} aria-label={playing ? t({ ar: 'إيقاف مؤقت', en: 'Pause' }) : t({ ar: 'تشغيل', en: 'Play' })}>
          {playing ? <IconPause size={18} /> : <IconPlay size={18} />}
        </button>
        <span className="vp-time mono">
          {fmt(time)} / {fmt(dur)}
        </span>
        <button className="vp-btn" onClick={() => setMuted((m) => !m)} aria-label={muted ? t({ ar: 'تشغيل الصوت', en: 'Unmute' }) : t({ ar: 'كتم الصوت', en: 'Mute' })}>
          {muted ? <IconMute size={18} /> : <IconSound size={18} />}
        </button>
        <button
          className="vp-btn"
          onClick={() => {
            const v = ref.current as HTMLVideoElement & { webkitEnterFullscreen?: () => void }
            if (!v) return
            if (v.requestFullscreen) void v.requestFullscreen()
            else v.webkitEnterFullscreen?.()
          }}
          aria-label={t({ ar: 'ملء الشاشة', en: 'Full screen' })}
        >
          <IconFullscreen size={18} />
        </button>
        </div>
      </div>
    </div>
  )
}
