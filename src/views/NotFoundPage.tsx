'use client'

import { Link } from '~nav'
import { EmptyState } from '../components/States'
import { useT } from '../i18n/I18nContext'
import { useTitle } from '../lib/useTitle'

export function NotFoundPage() {
  const t = useT()
  useTitle(t('notFound.title'))
  return (
    <EmptyState
      heading="h1"
      title={t('notFound.heading')}
      action={
        <Link className="btn btn-primary" to="/">
          {t('common.findCar')}
        </Link>
      }
    >
      {t('notFound.body')}
    </EmptyState>
  )
}
