import { lazy, Suspense } from 'react'
import type { Slide } from '../data/types'
import { GoalSlide } from './GoalSlide'
import { EvidenceSlide } from './EvidenceSlide'
import { MapSlide } from './MapSlide'
import { ClosingSlide } from './ClosingSlide'

const CoverSlide = lazy(() => import('./CoverSlide'))

export function SlideView({ slide, maxStep }: { slide: Slide; maxStep: number }) {
  switch (slide.type) {
    case 'cover':
      return (
        <Suspense fallback={null}>
          <CoverSlide />
        </Suspense>
      )
    case 'map':
      return <MapSlide maxStep={maxStep} />
    case 'goal':
      return <GoalSlide slide={slide} maxStep={maxStep} />
    case 'evidence':
      return <EvidenceSlide slide={slide} maxStep={maxStep} />
    case 'closing':
      return <ClosingSlide maxStep={maxStep} />
  }
}
