import { beforeEach, describe, expect, it } from 'vitest'
import { mockApi, resetApp } from '../test/helpers'
import { car, list } from '../test/data'
import { loadCatalogSummary } from './catalogSummary'
import { clearCached } from './ttlCache'

describe('loadCatalogSummary', () => {
  beforeEach(() => {
    resetApp()
    clearCached()
  })

  it('needs two API calls however many categories there are, and fills missing counts with zero', async () => {
    const calls = mockApi({ 'GET /cars': list([car({ daily_rate: 300000 })], { total: 7 }), 'GET /cars/category-counts': { data: { city: 4, mpv: 3 } } })
    const summary = await loadCatalogSummary({ transmission: 'manual', sort: 'price_desc', page: 3, per_page: 24 })
    expect(calls).toHaveLength(2)
    expect(calls.find((call) => call.path === '/cars')?.search).toContain('sort=price_asc')
    expect(calls.find((call) => call.path === '/cars/category-counts')?.search).toBe('?transmission=manual')
    expect(summary).toMatchObject({ total: 7, fromPrice: 300000, categoryCounts: { city: 4, mpv: 3, suv: 0, sedan: 0, luxury: 0 } })
  })

  it('reuses the counts while only the page, the order or the category changes', async () => {
    const calls = mockApi({ 'GET /cars': list([car()], { total: 7 }), 'GET /cars/category-counts': { data: { city: 4 } } })
    await loadCatalogSummary({ page: 1, per_page: 12, sort: 'newest' })
    await loadCatalogSummary({ page: 2, per_page: 12, sort: 'price_asc' })
    await loadCatalogSummary({ page: 1, per_page: 12, sort: 'newest', category: 'city' })
    expect(calls.filter((call) => call.path === '/cars/category-counts')).toHaveLength(1)
  })

  it('prices the lowest car after a percentage promotion that applies to the dates', async () => {
    const promotion = { name: 'Sale', code: null, discount_type: 'percent' as const, discount_value: 10, ends_at: null, min_days: 3, flash_sale: false, left: null }
    mockApi({ 'GET /cars': list([car({ daily_rate: 300000, promotion })], { total: 1 }), 'GET /cars/category-counts': { data: {} } })
    const short = await loadCatalogSummary({ page: 1, per_page: 12, sort: 'newest', from: '2026-12-10', to: '2026-12-12' })
    expect(short?.fromPrice).toBe(300000)
    clearCached()
    const long = await loadCatalogSummary({ page: 1, per_page: 12, sort: 'newest', from: '2026-12-10', to: '2026-12-13' })
    expect(long?.fromPrice).toBe(270000)
  })

  it('returns nothing when the API fails', async () => {
    mockApi({})
    expect(await loadCatalogSummary({ page: 1, per_page: 12, sort: 'newest' })).toBeUndefined()
  })
})
