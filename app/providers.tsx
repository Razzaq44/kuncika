'use client'

import type { ReactNode } from 'react'
import { AuthProvider } from '../src/auth/AuthContext'
import { Layout } from '../src/components/Layout'
import { I18nProvider } from '../src/i18n/I18nContext'
import type { Locale } from '../src/i18n/locale'
import { BrandProvider } from '../src/lib/BrandContext'

export function Providers({ brand, locale, children }: { brand: string; locale: Locale; children: ReactNode }) {
  return (
    <I18nProvider locale={locale}>
      <BrandProvider name={brand}>
        <AuthProvider>
          <Layout>{children}</Layout>
        </AuthProvider>
      </BrandProvider>
    </I18nProvider>
  )
}
