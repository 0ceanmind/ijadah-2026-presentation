import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

export type Lang = 'ar' | 'en'
export type L = { ar: string; en: string }

type Ctx = {
  lang: Lang
  dir: 'rtl' | 'ltr'
  setLang: (l: Lang) => void
  t: (v: L | string) => string
}

const LangCtx = createContext<Ctx | null>(null)

const STORAGE_KEY = 'ijadah-lang'

function initialLang(): Lang {
  const fromHash = new URLSearchParams(location.search).get('lang')
  if (fromHash === 'en' || fromHash === 'ar') return fromHash
  const saved = localStorage.getItem(STORAGE_KEY)
  return saved === 'en' ? 'en' : 'ar'
}

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(initialLang)
  const dir = lang === 'ar' ? 'rtl' : 'ltr'

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = dir
    localStorage.setItem(STORAGE_KEY, lang)
    document.title =
      lang === 'ar'
        ? 'عرض الإنجازات والشواهد الداعمة لنظام إجادة 2026'
        : 'Achievements and Supporting Evidence for the 2026 Ijadah System'
  }, [lang, dir])

  const value = useMemo<Ctx>(
    () => ({
      lang,
      dir,
      setLang,
      t: (v) => (typeof v === 'string' ? v : v[lang]),
    }),
    [lang, dir],
  )
  return <LangCtx.Provider value={value}>{children}</LangCtx.Provider>
}

export function useLang() {
  const c = useContext(LangCtx)
  if (!c) throw new Error('useLang outside LangProvider')
  return c
}

/** Arabic-Indic digits are not used: the source deck uses Western digits throughout. */
export const pad2 = (n: number) => String(n).padStart(2, '0')
