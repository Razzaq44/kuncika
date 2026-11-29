import { useCallback } from 'react'
import { errorText, type ApiError } from '../api/errors'
import { useLocale } from './I18nContext'

export function useErrorText(): (error: ApiError) => string {
  const locale = useLocale()
  return useCallback((error: ApiError) => errorText(error, locale), [locale])
}
