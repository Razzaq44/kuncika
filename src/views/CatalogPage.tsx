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
import { FilterSheet, type SheetValues } from '../components/FilterSheet'
import { EmptyState, ErrorState, LoadingState } from '../components/States'
import { categories, pageSizes, parseCatalog, transmissions } from '../lib/catalog'
import type { CatalogSummary } from '../lib/catalogSummary'
import { formatRupiah } from '../lib/money'
import { formatDays, formatShortDate, validateRange } from '../lib/dates'
import { useLocale, useT } from '../i18n/I18nContext'
import { categoryLabel, transmissionLabel } from '../lib/labels'
import { useForm } from '../lib/useForm'
import { useNarrow } from '../lib/useNarrow'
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
  const activeChips = [
    transmission && { names: ['transmission'], label: t(`transmission.${transmission as keyof typeof transmissionLabel}`) },
    seatsMin && { names: ['seats_min'], label: t('catalog.activeSeats', { count: seatsMin }) },
    (priceMin || priceMax) && {
      names: ['price_min', 'price_max'],
      label: priceMin && priceMax ? t('catalog.priceBetween', { from: formatRupiah(priceMin), to: formatRupiah(priceMax) }) : priceMin ? t('catalog.priceFrom', { price: formatRupiah(priceMin) }) : t('catalog.priceUpTo', { price: formatRupiah(priceMax!) }),
    },
  ].filter((chip): chip is { names: string[]; label: string } => Boolean(chip))
  const narrow = useNarrow()
  const [sheetOpen, setSheetOpen] = useState(false)
  const { transmission: _transmission, seats_min: _seatsMin, price_min: _priceMin, price_max: _priceMax, sort: _sort, page: _page, per_page: _perPage, ...sheetBase } = query
  const sheetValues: SheetValues = { transmission, seats_min: seatsMin ? String(seatsMin) : '', price_min: priceMin ? String(priceMin) : '', price_max: priceMax ? String(priceMax) : '', sort }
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

  const removeFilters = (names: string[]) => {
    const updated = new URLSearchParams(params)
    updated.delete('page')
    for (const name of names) {
      updated.delete(name)
      form.setValue(name as 'transmission' | 'seats_min' | 'price_min' | 'price_max', '')
    }
    setParams(updated)
  }

  const applySheet = (values: SheetValues) => {
    const updated = new URLSearchParams(params)
    updated.delete('page')
    for (const [name, value] of Object.entries(values)) {
      if (value !== '' && !(name === 'sort' && value === 'newest')) updated.set(name, value)
      else updated.delete(name)
      form.setValue(name as keyof typeof form.values, value)
    }
    setSheetOpen(false)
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
          {summary && summary.total > 0 && <Highlights cheapest={summary.cheapest} search={search} rental={rental} days={days} />}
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

      {activeChips.length > 0 && (
        <ul className="active-filters" aria-label={t('catalog.activeFilters')}>
          {activeChips.map((chip) => (
            <li key={chip.names.join()}>
              <button type="button" className="chip chip-removable" aria-label={t('catalog.removeFilter', { name: chip.label })} onClick={() => removeFilters(chip.names)}>
                {chip.label}
                <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="catalog-layout">
        <aside className="filter-panel" aria-label={t('catalog.filters')}>
          <button
            type="button"
            className="btn filter-toggle"
            {...(narrow ? { 'aria-haspopup': 'dialog' as const } : { 'aria-expanded': filtersOpen, 'aria-controls': 'filter-body' })}
            onClick={() => (narrow ? setSheetOpen(true) : setFiltersOpen(!filtersOpen))}
          >
            {narrow && (
              <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="M4 7h9M17 7h3M4 17h3M11 17h9" />
                <circle cx="15" cy="7" r="2" />
                <circle cx="9" cy="17" r="2" />
              </svg>
            )}
            {narrow ? t('catalog.filters') : filtersOpen ? t('catalog.hideFilters') : t('catalog.showFilters')}
            {activeFilters > 0 && ` (${activeFilters})`}
            {!narrow && (
              <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="m6 9 6 6 6-6" />
              </svg>
            )}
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
        {narrow && <FilterSheet open={sheetOpen} values={sheetValues} base={sheetBase} onApply={applySheet} onClose={() => setSheetOpen(false)} />}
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
