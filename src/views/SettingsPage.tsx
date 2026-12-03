'use client'

import { Link } from '~nav'
import { useAuth } from '../auth/AuthContext'
import { useT } from '../i18n/I18nContext'
import { useTitle } from '../lib/useTitle'

export function SettingsPage() {
  const t = useT()
  useTitle(t('settings.title'))
  const { user, restoring } = useAuth()
  const links = [
    ...(user ? [{ to: '/account', label: t('settings.account') }] : []),
    ...(!user && !restoring
      ? [
          { to: '/login', label: t('settings.signIn') },
          { to: '/register', label: t('settings.register') },
        ]
      : []),
    { to: '/help', label: t('settings.help') },
  ]
  return (
    <div className="stack">
      <h1>{t('settings.title')}</h1>
      <ul className="settings-list">
        {links.map((link) => (
          <li key={link.to}>
            <Link to={link.to}>
              <span>{link.label}</span>
              <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="m9 6 6 6-6 6" />
              </svg>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
