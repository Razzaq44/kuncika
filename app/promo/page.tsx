import type { Metadata } from 'next'
import { getLocale } from '../../src/i18n/server'
import { translate } from '../../src/i18n/translate'
import { PromoPage } from '../../src/views/PromoPage'

export async function generateMetadata(): Promise<Metadata> {
  return { title: translate(await getLocale(), 'nav.promo') }
}

export default function Page() {
  return <PromoPage />
}
