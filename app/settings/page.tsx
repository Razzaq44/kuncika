import type { Metadata } from 'next'
import { getLocale } from '../../src/i18n/server'
import { translate } from '../../src/i18n/translate'
import { SettingsPage } from '../../src/views/SettingsPage'

export async function generateMetadata(): Promise<Metadata> {
  return { title: translate(await getLocale(), 'settings.title'), robots: { index: false } }
}

export default function Page() {
  return <SettingsPage />
}
