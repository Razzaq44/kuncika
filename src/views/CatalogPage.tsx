'use client'

import { useState } from 'react'
import { useSearchParams } from '~nav'
import { listCars } from '../api/queries'
import { Alert } from '../components/Alert'
import { CarCard } from '../components/CarCard'
import { CatalogInfo } from '../components/CatalogInfo'
import { Highlights } from '../components/Highlights'
import { PromoBanner, type Banner } from '../components/PromoBanner'
import { PageSize, Pager } from '../components/Pager'
import { SelectField, TextField } from '../components/TextField'
import { EmptyState, ErrorState, LoadingState } from '../components/States'
import { categories, pageSizes, parseCatalog, transmissions } from '../lib/catalog'
import type { CatalogSummary } from '../lib/catalogSummary'
import { formatRupiah } from '../lib/money'
import { formatDays, formatShortDate, validateRange } from '../lib/dates'
import { useLocale, useT } from '../i18n/I18nContext'
import { categoryLabel, transmissionLabel } from '../lib/labels'
import { useForm } from '../lib/useForm'
import { useResource } from '../lib/useResource'
import { useTitle } from '../lib/useTitle'

type Initial = Awaited<ReturnType<typeof listCars>>

export function CatalogPage({ initial, summary, banner }: { initial?: Initial; summary?: CatalogSummary; banner?: Banner | null }) {
  const [params, setParams] = useSearchParams()
  const t = useT()
  const locale = useLocale()
  const { from, to, hasDates, days, category, transmission, sort, seatsMin, priceMax, priceMin, rental, query } = parseCatalog(params)

  useTitle(hasDates ? t('catalog.titleDates', { from: formatShortDate(from, locale), to: formatShortDate(to, locale) }) : t('catalog.title'))

  const { state, reload } = useResource((signal) => listCars(query, signal), [params.toString()], initial)

  const form = useForm(
    { from, to, rental, category, transmission, seats_min: seatsMin ? String(seatsMin) : '', price_max: priceMax ? String(priceMax) : '', price_min: priceMin ? String(priceMin) : '', sort },
    (values) => {
      if (values.from === '' && values.to === '') return {}
      const problems = validateRange({ start: values.from, end: values.to }, new Date(), locale)
      return { from: problems.start, to: problems.end }
    },
  )

  const apply = form.submit((values) => {
    const next = new URLSearchParams()
    for (const [name, value] of Object.entries(values)) {
      if (value !== '' && !(name === 'sort' && value === 'newest') && !(name === 'rental' && value === 'self_drive')) next.set(name, value)
    }
    setParams(next)
  })

  const activeFilters = [transmission, seatsMin, priceMin, priceMax, sort !== 'newest'].filter(Boolean).length
  const [filtersOpen, setFiltersOpen] = useState(Boolean(category || transmission || seatsMin || priceMax || priceMin || sort !== 'newest'))
  const carParams = new URLSearchParams()
  if (hasDates) {
    carParams.set('from', from)
    carParams.set('to', to)
  }
  if (rental === 'with_driver') carParams.set('rental', rental)
  const search = carParams.size > 0 ? `?${carParams.toString()}` : ''
  const goToPage = (next: number) => {
    const updated = new URLSearchParams(params)
    if (next > 1) updated.set('page', String(next))
    else updated.delete('page')
    setParams(updated)
    document.getElementById('results')?.scrollIntoView?.({ block: 'start' })
  }

  const changePageSize = (size: number) => {
    const updated = new URLSearchParams(params)
    updated.delete('page')
    if (size !== pageSizes[0]) updated.set('per_page', String(size))
    else updated.delete('per_page')
    setParams(updated)
  }

  const chooseCategory = (value: string) => {
    const updated = new URLSearchParams(params)
    updated.delete('page')
    if (value) updated.set('category', value)
    else updated.delete('category')
    form.setValue('category', value)
    setParams(updated)
  }

  const chooseFilter = (name: 'transmission' | 'sort', value: string) => {
    const updated = new URLSearchParams(params)
    updated.delete('page')
    if (value && !(name === 'sort' && value === 'newest')) updated.set(name, value)
    else updated.delete(name)
    form.setValue(name, value)
    setParams(updated)
  }

  return (
    <div className="stack-large">
      {banner && <PromoBanner banner={banner} />}
      <section className="band" aria-labelledby="search-title">
        <div className="band-top">
          <div className="stack-small">
            {hasDates ? (
              <h1 id="search-title" className="band-title" aria-label={t('catalog.headlineLabel', { from, to })}>
                <span>{formatShortDate(from, locale)}</span>
                <span className="arrow" aria-hidden="true">
                  →
                </span>
                <span>{formatShortDate(to, locale)}</span>
              </h1>
            ) : (
              <h1 id="search-title" className="band-title">
                {t('catalog.headlineNoDates')}
              </h1>
            )}
            <p className="band-lead">
              {hasDates && days !== null
                ? t('catalog.leadDates', { days: formatDays(days, locale) })
                : t('catalog.leadNoDates')}
            </p>
            {summary && summary.total > 0 && summary.fromPrice !== null && (
              <p className="band-fact">
                {t('catalog.count', { count: summary.total })}
                {rental === 'self_drive' && t('catalog.fromPrice', { price: formatRupiah(summary.fromPrice) })}
              </p>
            )}
          </div>
          {summary && summary.total > 0 && <Highlights cheapest={summary.cheapest} search={search} rental={rental} />}
          </div>
        <form onSubmit={apply} noValidate className="search-card">
          <p className="muted">{t('catalog.bothOrNeither')}</p>
          <div className="filters">
            <SelectField
              label={t('catalog.rental')}
              name="rental"
              value={form.values.rental}
              options={[
                { value: 'self_drive', label: t('rental.self_drive') },
                { value: 'with_driver', label: t('rental.with_driver') },
              ]}
              onChange={(value) => form.setValue('rental', value)}
            />
            <TextField label={t('catalog.pickup')} type="date" autoComplete="off" {...form.bind('from')} />
            <TextField label={t('catalog.return')} type="date" autoComplete="off" {...form.bind('to')} />
            <button type="submit" className="btn btn-primary">
              {t('catalog.search')}
            </button>
          </div>
        </form>
      </section>

      {params.get('from') && !hasDates && <Alert kind="warning">{t('catalog.badDates')}</Alert>}

      <h2 id="results" className="visually-hidden">
        {t('catalog.cars')}
      </h2>
      <div className="results-head">
        <div className="chips" role="group" aria-label={t('catalog.typeGroup')}>
          <button type="button" className="chip" aria-pressed={category === ''} onClick={() => chooseCategory('')}>
            {t('catalog.allTypes')}
          </button>
          {categories
            .filter((value) => !summary || summary.categoryCounts[value] > 0 || value === category)
            .map((value) => (
              <button key={value} type="button" className="chip" aria-pressed={category === value} onClick={() => chooseCategory(value)}>
                {t(`category.${value as keyof typeof categoryLabel}`)}
                {summary ? ` (${summary.categoryCounts[value]})` : ''}
              </button>
            ))}
        </div>
        {state.status === 'ready' && state.data.data.length > 0 && (
          <div className="results-meta">
            <p role="status" className="results-count">
              {state.data.meta.total > state.data.meta.per_page
                ? t('catalog.range', { from: (state.data.meta.page - 1) * state.data.meta.per_page + 1, to: Math.min(state.data.meta.page * state.data.meta.per_page, state.data.meta.total), total: state.data.meta.total })
                : t('catalog.count', { count: state.data.meta.total })}
              {hasDates ? t('catalog.countFree') : ''}
            </p>
            {state.data.meta.total > pageSizes[0] && <PageSize value={state.data.meta.per_page} sizes={pageSizes} onChange={changePageSize} />}
          </div>
        )}
      </div>

      <div className="catalog-layout">
        <aside className="filter-panel" aria-label={t('catalog.filters')}>
          <button type="button" className="btn btn-plain filter-toggle" aria-expanded={filtersOpen} aria-controls="filter-body" onClick={() => setFiltersOpen(!filtersOpen)}>
            {filtersOpen ? t('catalog.hideFilters') : t('catalog.showFilters')}
            {activeFilters > 0 && ` (${activeFilters})`}
            <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
          <form id="filter-body" className="filter-body" data-open={filtersOpen} onSubmit={apply} noValidate>
            <SelectField
              label={t('catalog.transmission')}
              name="transmission"
              value={form.values.transmission}
              options={[{ value: '', label: t('catalog.anyTransmission') }, ...transmissions.map((value) => ({ value, label: t(`transmission.${value as keyof typeof transmissionLabel}`) }))]}
              onChange={(value) => chooseFilter('transmission', value)}
            />
            <TextField label={t('catalog.seatsMin')} type="number" inputMode="numeric" min="1" {...form.bind('seats_min')} />
            <div className="field-pair">
              <TextField label={t('catalog.priceMin')} type="number" inputMode="numeric" min="1" {...form.bind('price_min')} />
              <TextField label={t('catalog.priceMax')} type="number" inputMode="numeric" min="1" {...form.bind('price_max')} />
            </div>
            <SelectField
              label={t('catalog.orderBy')}
              name="sort"
              value={form.values.sort}
              options={[
                { value: 'newest', label: t('catalog.orderNewest') },
                { value: 'price_asc', label: t('catalog.orderPriceAsc') },
                { value: 'price_desc', label: t('catalog.orderPriceDesc') },
              ]}
              onChange={(value) => chooseFilter('sort', value)}
            />
            <div className="row">
              <button type="button" className="btn btn-plain" onClick={() => setParams(new URLSearchParams())}>
                {t('catalog.clear')}
              </button>
              <button type="submit" className="btn btn-primary">
                {t('catalog.apply')}
              </button>
            </div>
          </form>
        </aside>

        <section aria-labelledby="results">
          {state.status === 'loading' && <LoadingState label={t('catalog.loading')} shape="list" />}
          {state.status === 'error' && <ErrorState title={t('catalog.loadError')} error={state.error} onRetry={reload} />}
          {state.status === 'ready' && state.data.data.length === 0 && (
            <EmptyState
              title={hasDates ? t('catalog.emptyDates') : t('catalog.emptyFilters')}
              action={
                <button type="button" className="btn" onClick={() => setParams(new URLSearchParams())}>
                  {t('catalog.clearAll')}
                </button>
              }
            >
              {hasDates ? t('catalog.emptyDatesHint') : t('catalog.emptyFiltersHint')}
            </EmptyState>
          )}
          {state.status === 'ready' && state.data.data.length > 0 && (
            <div className="stack">
              <ul className="car-list">
                {state.data.data.map((car) => (
                  <CarCard key={car.id} car={car} days={days} search={search} rental={rental} />
                ))}
              </ul>
              <Pager page={state.data.meta.page} perPage={state.data.meta.per_page} total={state.data.meta.total} onPage={goToPage} />
            </div>
          )}
        </section>
      </div>
      <CatalogInfo car={summary?.cheapest ?? null} days={days} />
    </div>
  )
}
