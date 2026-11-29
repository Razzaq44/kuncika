import type { Locale } from '../i18n/locale'
import { translate } from '../i18n/translate'

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function requiredText(value: string, message: string): string | undefined {
  return value.trim() === '' ? message : undefined
}

export function emailProblem(value: string, locale: Locale = 'en'): string | undefined {
  if (value.trim() === '') return translate(locale, 'check.emailMissing')
  return emailPattern.test(value.trim()) ? undefined : translate(locale, 'check.emailFormat')
}

export function newPasswordProblem(value: string, locale: Locale = 'en'): string | undefined {
  if (value === '') return translate(locale, 'check.passwordMissing')
  if (value.length < 8) return translate(locale, 'check.passwordShort')
  if (value.length > 72) return translate(locale, 'check.passwordLong')
  return undefined
}

export function safeNext(value: string | null): string {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.includes('\\')) return '/'
  return value
}
