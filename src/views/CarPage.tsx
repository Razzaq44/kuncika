'use client'

import { Link, useParams, useSearchParams } from '~nav'
import { getAvailability, getCar } from '../api/queries'
import { BookingPanel } from '../components/BookingPanel'
import { Gallery } from '../components/Gallery'
import { Specs } from '../components/Specs'
import { Steps } from '../components/Steps'
import { ErrorState, LoadingState } from '../components/States'
import { useT } from '../i18n/I18nContext'
import { addDays, today } from '../lib/dates'
import { formatRupiah } from '../lib/money'
import { useResource } from '../lib/useResource'
import { useTitle } from '../lib/useTitle'

const lookahead = 120

type Initial = Awaited<ReturnType<typeof getCar>>

export function CarPage({ initial }: { initial?: Initial }) {
  const { slug = '' } = useParams()
  const [params] = useSearchParams()
  const t = useT()
  const car = useResource((signal) => getCar(slug, signal), [slug], initial)
  const availability = useResource((signal) => getAvailability(slug, today(), addDays(today(), lookahead), signal), [slug])
  useTitle(car.state.status === 'ready' ? `${car.state.data.data.brand} ${car.state.data.data.model}` : t('car.fallbackTitle'))

  if (car.state.status === 'loading') return <LoadingState label={t('car.loading')} />
  if (car.state.status === 'error') {
    return (
      <div className="stack">
        <ErrorState title={car.state.error.status === 404 ? t('car.notFound') : t('car.loadError')} error={car.state.error} onRetry={car.state.error.status === 404 ? undefined : car.reload} />
        <p>
          <Link to="/">{t('car.seeAll')}</Link>
        </p>
      </div>
    )
  }

  const item = car.state.data.data
  const unavailable = availability.state.status === 'ready' ? availability.state.data.data.unavailable : []
  return (
    <div className="stack-large">
      <nav className="crumbs" aria-label={t('car.breadcrumb')}>
        <Link to={`/${params.toString() ? `?${params.toString()}` : ''}`}>{t('car.back')}</Link>
      </nav>
      <Steps current={1} />
      <div className="detail">
        <div className="stack">
          <div className="stack-small">
            <h1>
              {item.brand} {item.model} {item.year}
            </h1>
            <Specs car={item} />
            <p className="price-day">{t('common.perDay', { price: formatRupiah(item.daily_rate) })}</p>
          </div>
          <Gallery car={item} />
          {item.description && <p className="measure">{item.description}</p>}
        </div>
        <div className="stack detail-aside">
          {availability.state.status === 'error' && <p role="alert">{t('car.availabilityError')}</p>}
          <BookingPanel key={item.id} car={item} unavailable={unavailable} initial={{ from: params.get('from') ?? '', to: params.get('to') ?? '', rental: params.get('rental') ?? '' }} />
        </div>
      </div>
    </div>
  )
}
