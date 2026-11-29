'use client'

import { useLocale, useSetLocale, useT } from '../i18n/I18nContext'
import { localeNames, type Locale } from '../i18n/locale'

export function LanguageSwitch({ short = false }: { short?: boolean }) {
  const locale = useLocale()
  const setLocale = useSetLocale()
  const t = useT()
  const other: Locale = locale === 'en' ? 'id' : 'en'
  const label = t('lang.switchTo', { name: localeNames[other] })
  return (
    <button type="button" className={short ? 'lang-switch' : undefined} lang={other} aria-label={label} title={label} onClick={() => setLocale(other)}>
      {short ? other.toUpperCase() : localeNames[other]}
    </button>
  )
}
