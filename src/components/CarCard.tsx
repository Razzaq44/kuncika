import { Link } from '~nav'
import type { CarSummary } from '../api/queries'
import { useLocale, useT } from '../i18n/I18nContext'
import { formatDays } from '../lib/dates'
import { formatRupiah } from '../lib/money'
import { photoSrcSet } from '../lib/photo'
import { promoDiscount } from '../lib/promotion'
import { priceOf, type RentalType } from '../lib/rental'
import { PromoNote, PromoPrice } from './PromoPrice'
import { Specs } from './Specs'

type Props = { car: CarSummary; days: number | null; search: string; rental?: RentalType }

export function CarCard({ car, days, search, rental = 'self_drive' }: Props) {
  const t = useT()
  const locale = useLocale()
  const title = `${car.brand} ${car.model} ${car.year}`
  const dailyPrice = priceOf(1, car.daily_rate, car.driver_daily_fee, rental, (car as { with_driver_daily_rate?: number }).with_driver_daily_rate).total
  const withDriver = rental === 'with_driver'
  return (
    <li className="car-card" data-photo={car.thumbnail_url ? 'yes' : 'no'}>
      <Link className="car-card-link" to={`/cars/${car.slug}${search}`}>
        <div className="car-photo">
          {car.promotion && <PromoNote promotion={car.promotion} compact part="tag" />}
          {car.thumbnail_url ? (
            <img className="photo" src={car.thumbnail_url} srcSet={photoSrcSet(car.thumbnail_url, [500])} sizes="(min-width: 960px) calc((100vw - 400px) / 2), (min-width: 600px) 45vw, 100vw" alt="" width="640" height="480" loading="lazy" />
          ) : (
            <div className="photo-empty">
              <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <circle cx="9" cy="10" r="1.5" />
                <path d="m21 16-5-5-8 8" />
              </svg>
              <span>{t('common.noPhoto')}</span>
            </div>
          )}
        </div>
        <div className="car-card-body">
          <h2>{title}</h2>
          <Specs car={car} />
          {car.promotion && <PromoNote promotion={car.promotion} compact part="details" />}
        </div>
        <div className="car-card-aside">
          <div>
            <PromoPrice dailyPrice={dailyPrice} promotion={car.promotion} days={days} showNote={false} />
            <p className="muted">{t(withDriver ? 'catalog.driverIncluded' : 'catalog.selfDriveNote')}</p>
            {days !== null && (
              <p className="muted">
                {t('catalog.totalFor', { total: formatRupiah(dailyPrice * days - promoDiscount(car.promotion, dailyPrice * days, days)), days: formatDays(days, locale) })}
              </p>
            )}
          </div>
          <span className="btn">{t('catalog.viewCar')}</span>
        </div>
      </Link>
    </li>
  )
}
