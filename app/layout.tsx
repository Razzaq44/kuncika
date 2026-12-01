import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import { getLocale } from '../src/i18n/server'
import { translate } from '../src/i18n/translate'
import { loadSiteName } from '../src/lib/business'
import { siteUrl } from '../src/lib/site'
import { loadSiteTheme, themeCss } from '../src/lib/siteTheme'
import '@fontsource/nunito/latin-400.css'
import '@fontsource/nunito/latin-600.css'
import 'react-day-picker/style.css'
import '../src/styles/tokens.css'
import '../src/styles/base.css'
import '../src/styles/components.css'
import { Providers } from './providers'

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale()
  const siteName = await loadSiteName()
  return {
    metadataBase: new URL(siteUrl),
    title: { default: siteName, template: `%s · ${siteName}` },
    description: translate(locale, 'meta.description', { brand: siteName }),
    openGraph: { siteName, type: 'website', locale: locale === 'id' ? 'id_ID' : 'en_ID' },
  }
}

export const dynamic = 'force-dynamic'

const themeScript = `try{var t=localStorage.getItem('theme');if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.dataset.theme=t}catch(e){}`

export const viewport: Viewport = { width: 'device-width', initialScale: 1 }

export default async function RootLayout({ children }: { children: ReactNode }) {
  const locale = await getLocale()
  const css = themeCss(await loadSiteTheme())
  const siteName = await loadSiteName()
  return (
    <html lang={locale} suppressHydrationWarning>
      <head>
        {css && <style id="site-theme" dangerouslySetInnerHTML={{ __html: css }} />}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <Providers brand={siteName} locale={locale}>
          {children}
        </Providers>
      </body>
    </html>
  )
}
