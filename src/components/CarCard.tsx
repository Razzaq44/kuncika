import { Link } from '~nav'
import type { CarSummary } from '../api/queries'
import { useLocale, useT } from '../i18n/I18nContext'
import { formatDays } from '../lib/dates'
import { formatRupiah } from '../lib/money'
import { priceOf, type RentalType } from '../lib/rental'
import { Specs } from './Specs'

type Props = { car: CarSummary; days: number | null; search: string; rental?: RentalType }

export function CarCard({ car, days, search, rental = 'self_drive' }: Props) {
  const t = useT()
  const locale = useLocale()
  const title = `${car.brand} ${car.model} ${car.year}`
  const dailyPrice = priceOf(1, car.daily_rate, car.driver_daily_fee, rental).total
  const withDriver = rental === 'with_driver'
  return (
    <li className="car-card">
      <Link className="car-card-link" to={`/cars/${car.slug}${search}`}>
        <div className="car-photo">
          {car.thumbnail_url ? <img className="photo" src={car.thumbnail_url} alt="" width="640" height="480" loading="lazy" /> : <div className="photo-empty">{t('common.noPhoto')}</div>}
        </div>
        <div className="car-card-body">
          <h2>{title}</h2>
          <Specs car={car} />
        </div>
        <div className="car-card-aside">
          <div>
            <p className="price-day">{t('common.perDay', { price: formatRupiah(dailyPrice) })}</p>
            {withDriver && <p className="muted">{t('catalog.driverIncluded')}</p>}
            {days !== null && (
              <p className="muted">
                {t('catalog.totalFor', { total: formatRupiah(dailyPrice * days), days: formatDays(days, locale) })}
              </p>
            )}
          </div>
          <span className="btn">{t('catalog.viewCar')}</span>
        </div>
      </Link>
    </li>
  )
}
