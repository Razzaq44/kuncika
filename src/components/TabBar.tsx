'use client'

import type { ReactNode } from 'react'
import { Link, useLocation } from '~nav'
import { useAuth } from '../auth/AuthContext'
import { useT } from '../i18n/I18nContext'

const roots = ['/', '/bookings', '/account', '/help']

function Tab({ to, label, children }: { to: string; label: string; children: ReactNode }) {
  const { pathname } = useLocation()
  return (
    <Link to={to} className="tab" aria-current={pathname === to ? 'page' : undefined}>
      <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        {children}
      </svg>
      <span>{label}</span>
    </Link>
  )
}

export function TabBar() {
  const { user, restoring } = useAuth()
  const { pathname } = useLocation()
  const t = useT()
  if (!showsTabBar(pathname)) return null
  return (
    <nav className="tabbar" aria-label={t('nav.tabs')}>
      <Tab to="/" label={t('nav.cars')}>
        <path d="M5 16V9l2-4h10l2 4v7M3 16h18v3H3zM7 13h.01M17 13h.01" />
      </Tab>
      {user && (
        <Tab to="/bookings" label={t('nav.bookings')}>
          <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
        </Tab>
      )}
      {!user && (
        <Tab to="/help" label={t('nav.help')}>
          <circle cx="12" cy="12" r="9" />
          <path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 1-1 1.7M12 17h.01" />
        </Tab>
      )}
      {user && (
        <Tab to="/account" label={t('nav.account')}>
          <circle cx="12" cy="7" r="3" />
          <path d="M5 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2" />
        </Tab>
      )}
      {!user && !restoring && (
        <Tab to="/login" label={t('nav.signIn')}>
          <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3" />
        </Tab>
      )}
    </nav>
  )
}

export function showsTabBar(pathname: string): boolean {
  return roots.includes(pathname)
}
