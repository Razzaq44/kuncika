'use client'

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { defaultLocale, localeCookie, type Locale } from './locale'
import type { MessageKey } from './messages.en'
import { translate, type Vars } from './translate'

type Value = { locale: Locale; setLocale: (locale: Locale) => void }

const Context = createContext<Value>({ locale: defaultLocale, setLocale: () => undefined })

export function I18nProvider({ locale: initial, children }: { locale: Locale; children: ReactNode }) {
  const [locale, setLocaleState] = useState(initial)
  const setLocale = useCallback((next: Locale) => {
    document.cookie = `${localeCookie}=${next}; path=/; max-age=31536000; samesite=lax`
    document.documentElement.lang = next
    setLocaleState(next)
  }, [])
  const value = useMemo(() => ({ locale, setLocale }), [locale, setLocale])
  return <Context.Provider value={value}>{children}</Context.Provider>
}

export function useLocale(): Locale {
  return useContext(Context).locale
}

export function useSetLocale(): (locale: Locale) => void {
  return useContext(Context).setLocale
}

export function useT(): (key: MessageKey, vars?: Vars) => string {
  const locale = useLocale()
  return useCallback((key: MessageKey, vars?: Vars) => translate(locale, key, vars), [locale])
}
