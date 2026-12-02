import { createContext, useContext } from 'react'
import type { ImageMedia, MaterialMedia } from '../data/types'

export type DeckCtx = {
  index: number
  step: number
  /** true on phones / narrow screens: every step revealed, content scrolls */
  browse: boolean
  reducedMotion: boolean
  go: (target: number | string, step?: number) => void
  next: () => void
  prev: () => void
  openMaterial: (m: MaterialMedia['material']) => void
  openImage: (m: ImageMedia) => void
}

export const DeckContext = createContext<DeckCtx | null>(null)

export function useDeck() {
  const c = useContext(DeckContext)
  if (!c) throw new Error('useDeck outside Deck')
  return c
}

/** Effective step for a slide: browse mode reveals everything. */
export function useStep(max: number) {
  const { step, browse } = useDeck()
  return browse ? max : step
}
