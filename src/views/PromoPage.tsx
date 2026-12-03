'use client'

import { Link, useSearchParams } from '~nav'
import { listCars, type CarQuery, type CarSummary } from '../api/queries'
import { CarCard } from '../components/CarCard'
import { EmptyState, ErrorState, LoadingState } from '../components/States'
import { SelectField } from '../components/TextField'
import { useT } from '../i18n/I18nContext'
import { categories, transmissions } from '../lib/catalog'
import type { categoryLabel, transmissionLabel } from '../lib/labels'
import { useResource } from '../lib/useResource'
import { useTitle } from '../lib/useTitle'

const orders = ['price_asc', 'price_desc', 'newest']

export function PromoPage() {
  const t = useT()
  useTitle(t('nav.promo'))
  const [params, setParams] = useSearchParams()
  const category = categories.includes(params.get('category') ?? '') ? params.get('category')! : ''
  const transmission = transmissions.includes(params.get('transmission') ?? '') ? params.get('transmission')! : ''
  const sort = orders.includes(params.get('sort') ?? '') ? params.get('sort')! : 'price_asc'
  const query = { on_promo: true, per_page: 100, sort, ...(category ? { category } : {}), ...(transmission ? { transmission } : {}) } as CarQuery
  const { state, reload } = useResource((signal) => listCars(query, signal), [params.toString()])

  const choose = (name: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set(name, value)
    else next.delete(name)
    setParams(next)
  }

  const filtered = Boolean(category || transmission)
  const cars = state.status === 'ready' ? state.data.data : []
  const flash = cars.filter((car) => car.promotion?.flash_sale)
  const others = cars.filter((car) => !car.promotion?.flash_sale)

  return (
    <div className="stack-large">
      <div className="stack-small">
        <h1>{t('nav.promo')}</h1>
        <p className="measure muted">{t('promo.pageNote')}</p>
      </div>
      <div className="promo-filters">
        <div className="chips" role="group" aria-label={t('catalog.typeGroup')}>
          <button type="button" className="chip" aria-pressed={category === ''} onClick={() => choose('category', '')}>
            {t('catalog.allTypes')}
          </button>
          {categories.map((value) => (
            <button key={value} type="button" className="chip" aria-pressed={category === value} onClick={() => choose('category', value)}>
              {t(`category.${value as keyof typeof categoryLabel}`)}
            </button>
          ))}
        </div>
        <div className="promo-selects">
          <SelectField
            label={t('catalog.transmission')}
            name="transmission"
            value={transmission}
            options={[{ value: '', label: t('catalog.anyTransmission') }, ...transmissions.map((value) => ({ value, label: t(`transmission.${value as keyof typeof transmissionLabel}`) }))]}
            onChange={(value) => choose('transmission', value)}
          />
          <SelectField
            label={t('catalog.orderBy')}
            name="sort"
            value={sort}
            options={[
              { value: 'price_asc', label: t('catalog.orderPriceAsc') },
              { value: 'price_desc', label: t('catalog.orderPriceDesc') },
              { value: 'newest', label: t('catalog.orderNewest') },
            ]}
            onChange={(value) => choose('sort', value)}
          />
        </div>
      </div>
      {state.status === 'loading' && <LoadingState label={t('promo.loading')} shape="list" />}
      {state.status === 'error' && <ErrorState title={t('promo.loadError')} error={state.error} onRetry={reload} />}
      {state.status === 'ready' && cars.length === 0 && (
        <EmptyState
          title={filtered ? t('promo.noMatch') : t('promo.none')}
          action={
            <Link className="btn" to={filtered ? '/promo' : '/'}>
              {filtered ? t('catalog.clear') : t('promo.browse')}
            </Link>
          }
        >
          {t('promo.pageNote')}
        </EmptyState>
      )}
      <PromoSection id="promo-flash" title={t('flash.title')} cars={flash} />
      <PromoSection id="promo-others" title={t('promo.others')} cars={others} />
    </div>
  )
}

function PromoSection({ id, title, cars }: { id: string; title: string; cars: CarSummary[] }) {
  if (cars.length === 0) return null
  return (
    <section className="stack-small" aria-labelledby={id}>
      <h2 id={id}>{title}</h2>
      <ul className="car-list">
        {cars.map((car) => (
          <CarCard key={car.id} car={car} days={null} search="" />
        ))}
      </ul>
    </section>
  )
}
