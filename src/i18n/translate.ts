import type { Locale } from './locale'
import { en, type MessageKey } from './messages.en'
import { id } from './messages.id'

const catalogs = { en, id }

export type Vars = Record<string, string | number>

export function translate(locale: Locale, key: MessageKey, vars?: Vars): string {
  const entry = catalogs[locale][key]
  const text = typeof entry === 'string' ? entry : vars?.count === 1 ? entry.one : entry.other
  if (!vars) return text
  return text.replace(/\{(\w+)\}/g, (match, name: string) => (name in vars ? String(vars[name]) : match))
}

export function hasMessage(key: string): key is MessageKey {
  return key in en
}
