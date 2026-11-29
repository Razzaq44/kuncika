'use client'

import type { ReactNode } from 'react'
import { Navigate, useLocation } from '~nav'
import { LoadingState } from '../components/States'
import { useT } from '../i18n/I18nContext'
import { useAuth } from './AuthContext'

export function RequireAuth({ children }: { children: ReactNode }) {
  const { user, restoring } = useAuth()
  const location = useLocation()
  const t = useT()
  if (restoring) return <LoadingState label={t('auth.sessionChecking')} />
  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(location.pathname + location.search)}`} replace />
  return <>{children}</>
}
