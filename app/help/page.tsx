import type { Metadata } from 'next'
import { getLocale } from '../../src/i18n/server'
import { translate } from '../../src/i18n/translate'
import { HelpPage } from '../../src/views/HelpPage'

export async function generateMetadata(): Promise<Metadata> {
  return { title: translate(await getLocale(), 'help.title') }
}

export default function Page() {
  return <HelpPage />
}
