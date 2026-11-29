export const locales = ['en', 'id'] as const

export type Locale = (typeof locales)[number]

export const defaultLocale: Locale = 'en'

export const localeCookie = 'locale'

export const localeNames: Record<Locale, string> = { en: 'English', id: 'Bahasa Indonesia' }

export function parseLocale(value: string | null | undefined): Locale {
  return locales.find((locale) => locale === value) ?? defaultLocale
}
