import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  type ReactNode,
} from 'react'
import { useSearchParams } from 'react-router-dom'
import type { Lang } from '../types/home'
import { syncPrimeLocale } from '../prime/syncPrimeLocale'

type LangContextValue = {
  lang: Lang
  setLang: (next: Lang) => void
}

const LangContext = createContext<LangContextValue | null>(null)

function readLang(value: string | null): Lang {
  return value === 'en' ? 'en' : 'ar'
}

export function LangProvider({ children }: { children: ReactNode }) {
  const [searchParams, setSearchParams] = useSearchParams()

  const lang = useMemo(
    () => readLang(searchParams.get('lang')),
    [searchParams],
  )

  const setLang = useCallback(
    (next: Lang) => {
      setSearchParams(
        (prev) => {
          const p = new URLSearchParams(prev)
          p.set('lang', next)
          return p
        },
        { replace: true },
      )
    },
    [setSearchParams],
  )

  useEffect(() => {
    document.documentElement.lang = lang === 'ar' ? 'ar' : 'en'
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    syncPrimeLocale(lang)
  }, [lang])

  const value = useMemo(() => ({ lang, setLang }), [lang, setLang])

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>
}

export function useLang(): LangContextValue {
  const ctx = useContext(LangContext)
  if (!ctx) {
    throw new Error('useLang must be used within LangProvider')
  }
  return ctx
}
