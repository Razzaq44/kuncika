import type { Metadata } from 'next'
import { getStorefront, listCars } from '../src/api/queries'
import { getLocale } from '../src/i18n/server'
import { translate } from '../src/i18n/translate'
import { parseCatalog } from '../src/lib/catalog'
import { loadSiteName } from '../src/lib/business'
import { loadCatalogSummary } from '../src/lib/catalogSummary'
import { cached } from '../src/lib/ttlCache'
import { toSearchParams } from '../src/lib/serverData'
import { CatalogPage } from '../src/views/CatalogPage'

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const filtered = toSearchParams(await searchParams).size > 0
  const locale = await getLocale()
  const siteName = await loadSiteName()
  return {
    title: { absolute: `${translate(locale, 'catalog.title')} · ${siteName}` },
    alternates: { canonical: '/' },
    robots: filtered ? { index: false, follow: true } : undefined,
  }
}

export default async function Page({ searchParams }: Props) {
  const params = toSearchParams(await searchParams)
  const { query } = parseCatalog(params)
  const [initial, summary, storefront, flash] = await Promise.all([
    listCars(query).catch(() => undefined),
    loadCatalogSummary(query),
    cached('storefront', 60_000, () => getStorefront()).catch(() => undefined),
    cached('flash-sale', 30_000, () => listCars({ flash_sale: true, per_page: 100 })).catch(() => undefined),
  ])
  return <CatalogPage key={params.toString()} initial={initial} summary={summary} banners={storefront?.data.banners} flash={flash?.data} />
}
