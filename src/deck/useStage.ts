import { useEffect, useState } from 'react'

const W = 1600
const H = 900

export function useStage() {
  const compute = () => {
    const vw = window.innerWidth
    const vh = window.innerHeight
    const browse = vw < 900 || (vh > vw && vw < 1100) || vh < 480
    const scale = Math.min(vw / W, vh / H)
    return { scale, browse }
  }
  const [s, setS] = useState(compute)
  useEffect(() => {
    const on = () => setS(compute())
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  return s
}

export function useReducedMotion() {
  const q = '(prefers-reduced-motion: reduce)'
  const [r, setR] = useState(() => window.matchMedia(q).matches)
  useEffect(() => {
    const m = window.matchMedia(q)
    const on = () => setR(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  return r
}
