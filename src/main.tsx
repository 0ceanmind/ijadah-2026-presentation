import { StrictMode, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { LangProvider, useLang } from './i18n'
import { Deck } from './deck/Deck'
import { Overlay } from './ui/Overlay'
import './styles/base.css'
import './styles/deck.css'
import './styles/slides.css'

/* `?material=memory|jfet|logisim` opens one rebuilt material on its own (development preview). */
const preview = new URLSearchParams(location.search).get('material')
const previews = {
  memory: lazy(() => import('./remakes/memory/MemoryDeck')),
  jfet: lazy(() => import('./remakes/jfet/JfetSheet')),
  logisim: lazy(() => import('./remakes/logic/LogicLab')),
} as const

function Preview({ name }: { name: keyof typeof previews }) {
  const { t } = useLang()
  const C = previews[name]
  return (
    <Overlay title={t({ ar: 'معاينة', en: 'Preview' })} onClose={() => (location.search = '')}>
      <Suspense fallback={null}>
        <C onClose={() => (location.search = '')} />
      </Suspense>
    </Overlay>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LangProvider>
      {preview && preview in previews ? <Preview name={preview as keyof typeof previews} /> : <Deck />}
    </LangProvider>
  </StrictMode>,
)
