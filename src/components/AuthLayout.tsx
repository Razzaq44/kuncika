'use client'

import type { ReactNode } from 'react'
import { useT } from '../i18n/I18nContext'

export function AuthLayout({ children }: { children: ReactNode }) {
  const t = useT()
  return (
    <div className="auth-page">
      <aside className="auth-aside">
        <p className="auth-title">{t('auth.asideTitle')}</p>
        <ul className="auth-points">
          <li>{t('auth.asideFree')}</li>
          <li>{t('auth.asideHold')}</li>
          <li>{t('auth.asideCancel')}</li>
        </ul>
      </aside>
      <div className="stack form-narrow auth-card">{children}</div>
    </div>
  )
}
