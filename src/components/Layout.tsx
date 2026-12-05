'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import { Link, useLocation } from '~nav'
import { useAuth } from '../auth/AuthContext'
import { useT } from '../i18n/I18nContext'
import { useBrand } from '../lib/BrandContext'
import { BrandLogo } from './BrandLogo'
import { productName } from '../lib/site'
import { LanguageSwitch } from './LanguageSwitch'
import { TabBar, showsTabBar } from './TabBar'
import { ThemeToggle } from './ThemeToggle'

function NavItem({ to, end, children }: { to: string; end?: boolean; children: ReactNode }) {
  const { pathname } = useLocation()
  const active = end ? pathname === to : pathname === to || pathname.startsWith(`${to}/`)
  return (
    <Link to={to} className={active ? 'active' : undefined} aria-current={active ? 'page' : undefined}>
      {children}
    </Link>
  )
}

export function Layout({ children }: { children: ReactNode }) {
  const brandName = useBrand()
  const { user, restoring } = useAuth()
  const location = useLocation()
  const t = useT()
  const first = useRef(true)

  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    const heading = document.querySelector<HTMLElement>('main h1')
    if (heading) {
      heading.setAttribute('tabindex', '-1')
      heading.focus()
    }
  }, [location.pathname])

  return (
    <>
      <a className="skip-link" href="#main">
        {t('nav.skip')}
      </a>
      <header className="shell-header">
        <div className="shell-bar">
          <Link className="brand" to="/">
            <BrandLogo name={brandName} />
          </Link>
          <nav className="nav" aria-label={t('nav.main')}>
            <div className="nav-group">
              <NavItem to="/" end>
                {t('nav.cars')}
              </NavItem>
              {user && <NavItem to="/bookings">{t('nav.bookings')}</NavItem>}
              <NavItem to="/help">{t('nav.help')}</NavItem>
            </div>
            <div className="nav-group">
              <LanguageSwitch short />
              <ThemeToggle />
              {user && (
                <NavItem to="/account">
                  <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                    <circle cx="12" cy="7" r="3" />
                    <path d="M5 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2" />
                  </svg>
                  <span className="nav-label">{t('nav.account')}</span>
                </NavItem>
              )}
              {!user && !restoring && (
                <Link to="/login" className="nav-signin" aria-current={location.pathname === '/login' ? 'page' : undefined}>
                  {t('nav.signIn')}
                </Link>
              )}
            </div>
          </nav>
        </div>
      </header>
      <main id="main" className="page" data-tabs={showsTabBar(location.pathname) || undefined}>
        {children}
      </main>
      <footer className="footer" data-tabs={showsTabBar(location.pathname) || undefined}>
        <div className="footer-inner">
          <p>{t('footer.note')}</p>
          <p>
            <Link to="/help">{t('footer.help')}</Link>
          </p>
          <p>
            <LanguageSwitch />
          </p>
          {brandName !== productName && <p className="footer-powered">{t('footer.powered', { name: productName })}</p>}
        </div>
      </footer>
      <TabBar />
    </>
  )
}
