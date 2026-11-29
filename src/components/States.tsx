import type { ReactNode } from 'react'
import type { ApiError } from '../api/errors'
import { useT } from '../i18n/I18nContext'
import { useErrorText } from '../i18n/useErrorText'

export function LoadingState({ label, shape = 'detail' }: { label: string; shape?: 'list' | 'detail' }) {
  const rows = shape === 'list' ? 3 : 1
  return (
    <div role="status">
      <p className="visually-hidden">{label}…</p>
      <div className="skeleton" aria-hidden="true">
        {Array.from({ length: rows }, (_, index) => (
          <div key={index} className="skeleton-row">
            <div className="skeleton-photo" />
            <div className="stack-small">
              <div className="skeleton-bar skeleton-bar-wide" />
              <div className="skeleton-bar" />
              <div className="skeleton-bar skeleton-bar-short" />
            </div>
            <div className="skeleton-bar skeleton-bar-short" />
          </div>
        ))}
      </div>
    </div>
  )
}

export function ErrorState({ title, error, onRetry }: { title: string; error: ApiError; onRetry?: () => void }) {
  const t = useT()
  const errorText = useErrorText()
  return (
    <div className="state" role="alert">
      <h2>{title}</h2>
      <p>{errorText(error)}</p>
      {onRetry && (
        <button type="button" className="btn" onClick={onRetry}>
          {t('common.tryAgain')}
        </button>
      )}
    </div>
  )
}

export function EmptyState({ title, children, action, heading: Heading = 'h2' }: { title: string; children: ReactNode; action?: ReactNode; heading?: 'h1' | 'h2' }) {
  return (
    <div className="state">
      <Heading>{title}</Heading>
      <p>{children}</p>
      {action}
    </div>
  )
}
