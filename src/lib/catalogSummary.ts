import { getCategoryCounts, listCars, type CarQuery, type CarSummary } from '../api/queries'
import { categories } from './catalog'
import { daysBetween } from './dates'
import { percentOff } from './promotion'
import { cached } from './ttlCache'

const summaryTtl = 30_000

export type CatalogSummary = { total: number; fromPrice: number | null; categoryCounts: Record<string, number>; cheapest: CarSummary | null }

export async function loadCatalogSummary(query: CarQuery): Promise<CatalogSummary | undefined> {
  const { category, page: _page, per_page: _perPage, sort: _sort, ...filters } = query
  try {
    const [cheapest, counts] = await Promise.all([
      cached(`cheapest:${JSON.stringify({ ...filters, category })}`, summaryTtl, () => listCars({ ...query, sort: 'price_asc', page: 1, per_page: 1 })),
      cached(`counts:${JSON.stringify(filters)}`, summaryTtl, () => getCategoryCounts(filters)),
    ])
    const lowest = cheapest.data[0]
    const days = query.from && query.to ? daysBetween(query.from, query.to) : null
    return {
      total: cheapest.meta.total,
      fromPrice: lowest ? lowest.daily_rate - percentOff(lowest.promotion, lowest.daily_rate, days) : null,
      cheapest: cheapest.data[0] ?? null,
      categoryCounts: Object.fromEntries(categories.map((name) => [name, counts.data[name] ?? 0])),
    }
  } catch {
    return undefined
  }
}
