'use client'

import type { ReactNode } from 'react'
import { Link, useLocation } from '~nav'
import { useT } from '../i18n/I18nContext'

const roots = ['/', '/bookings', '/account', '/help', '/promo', '/settings']

function Tab({ to, label, also, children }: { to: string; label: string; also?: string; children: ReactNode }) {
  const { pathname } = useLocation()
  return (
    <Link to={to} className="tab" aria-current={pathname === to || pathname === also ? 'page' : undefined}>
      <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        {children}
      </svg>
      <span>{label}</span>
    </Link>
  )
}

export function TabBar() {
  const { pathname } = useLocation()
  const t = useT()
  if (!showsTabBar(pathname)) return null
  return (
    <nav className="tabbar" aria-label={t('nav.tabs')}>
      <Tab to="/help" label={t('nav.help')}>
        <circle cx="12" cy="12" r="9" />
        <path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 1-1 1.7M12 17h.01" />
      </Tab>
      <Tab to="/bookings" label={t('nav.bookingsTab')}>
        <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
      </Tab>
      <Link to="/" className="tab tab-center" aria-current={pathname === '/' ? 'page' : undefined}>
        <span className="tab-circle">
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M5 16V9l2-4h10l2 4v7M3 16h18v3H3zM7 13h.01M17 13h.01" />
          </svg>
        </span>
        <span>{t('nav.cars')}</span>
      </Link>
      <Tab to="/promo" label={t('nav.promo')}>
        <path d="M3 12V4h8l10 10-8 8L3 12zM7.5 8.5h.01" />
      </Tab>
      <Tab to="/settings" label={t('nav.settings')} also="/account">
        <path d="M4 7h9M17 7h3M4 17h3M11 17h9" />
        <circle cx="15" cy="7" r="2" />
        <circle cx="9" cy="17" r="2" />
      </Tab>
    </nav>
  )
}

export function showsTabBar(pathname: string): boolean {
  return roots.includes(pathname)
}
