'use client'

import { Link } from '~nav'
import { useAuth } from '../auth/AuthContext'
import { useT } from '../i18n/I18nContext'
import { useTitle } from '../lib/useTitle'

export function SettingsPage() {
  const t = useT()
  useTitle(t('settings.title'))
  const { user, restoring } = useAuth()
  return (
    <div className="stack">
      {!restoring && (
        <Link to={user ? '/account' : '/login'} className="profile-head">
          <span className="profile-avatar" aria-hidden="true">
            <svg className="icon" viewBox="0 0 24 24" focusable="false">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1" />
            </svg>
          </span>
          <span className="profile-text">
            <strong>{user ? user.full_name : t('settings.guest')}</strong>
            <span className="muted">{user ? t(user.email_verified ? 'settings.verified' : 'settings.unverified') : t('settings.guestNote')}</span>
          </span>
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="m9 6 6 6-6 6" />
          </svg>
        </Link>
      )}
      <h1>{t('settings.title')}</h1>
      <ul className="settings-list">
        <li>
          <Link to="/help">
            <span>{t('settings.help')}</span>
            <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="m9 6 6 6-6 6" />
            </svg>
          </Link>
        </li>
      </ul>
    </div>
  )
}
