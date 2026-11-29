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

  it('returns nothing when the API fails', async () => {
    mockApi({})
    expect(await loadCatalogSummary({ page: 1, per_page: 12, sort: 'newest' })).toBeUndefined()
  })
})
