import type { Locale } from '../i18n/locale'
import { hasMessage, translate } from '../i18n/translate'

export type FieldErrors = Record<string, string>

export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly fields: FieldErrors

  constructor(status: number, code: string, message: string, fields: FieldErrors = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.fields = fields
  }
}

export function toApiError(status: number, body: unknown): ApiError {
  const error = (body as { error?: { code?: unknown; message?: unknown; details?: unknown } } | null)?.error
  const code = typeof error?.code === 'string' ? error.code : 'unknown'
  const known = `error.${code}`
  const message = code !== 'unknown' && hasMessage(known) ? translate('en', known) : typeof error?.message === 'string' && error.message !== '' ? error.message : translate('en', 'error.unknown')
  const fields: FieldErrors = {}
  if (error?.details && typeof error.details === 'object') {
    for (const [field, problem] of Object.entries(error.details as Record<string, unknown>)) {
      if (typeof problem === 'string') fields[field] = problem
    }
  }
  return new ApiError(status, code, message, fields)
}

export function networkError(): ApiError {
  return new ApiError(0, 'network', translate('en', 'error.network'))
}

export function asApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error
  if (error instanceof DOMException && error.name === 'AbortError') throw error
  return networkError()
}

export function describeField(problem: string, locale: Locale = 'en'): string {
  const key = `field.${problem}`
  return hasMessage(key) ? translate(locale, key) : problem
}

export function errorText(error: ApiError, locale: Locale): string {
  const key = `error.${error.code}`
  if (error.code === 'unknown') return error.message === translate('en', 'error.unknown') ? translate(locale, 'error.unknown') : error.message
  return hasMessage(key) ? translate(locale, key) : error.message
}
