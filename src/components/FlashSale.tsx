import { Link } from '~nav'
import type { CarSummary } from '../api/queries'
import { useT } from '../i18n/I18nContext'
import { photoSrcSet } from '../lib/photo'
import { percentOff } from '../lib/promotion'
import { priceOf, type RentalType } from '../lib/rental'
import { PromoNote, PromoPrice } from './PromoPrice'

type Props = { cars: CarSummary[]; search: string; rental?: RentalType }

export function FlashSale({ cars, search, rental = 'self_drive' }: Props) {
  const t = useT()
  if (cars.length === 0) return null
  const cheapest = [...cars].sort((a, b) => shownPrice(a, rental) - shownPrice(b, rental)).slice(0, 4)
  return (
    <section className="flash" aria-labelledby="flash-title">
      <div className="flash-head">
        <div className="flash-title">
          <h2 id="flash-title">
            <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z" />
            </svg>
            {t('flash.title')}
          </h2>
          <Link to="/promo" className="flash-all">
            {t('flash.all')}
            <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </Link>
        </div>
        <p className="muted">{t('flash.note')}</p>
      </div>
      <ul className="flash-row">
        {cheapest.map((car) => (
          <li key={car.id} className="flash-card">
            <Link to={`/cars/${car.slug}${search}`}>
              <span className="car-photo flash-photo">
                {car.promotion && <PromoNote promotion={car.promotion} compact part="tag" />}
                {car.thumbnail_url && <img className="photo" src={car.thumbnail_url} srcSet={photoSrcSet(car.thumbnail_url, [500])} sizes="240px" alt="" width="320" height="240" loading="lazy" />}
              </span>
              <span className="flash-body">
                <strong>
                  {car.brand} {car.model} {car.year}
                </strong>
                <PromoPrice dailyPrice={priceOf(1, car.daily_rate, car.driver_daily_fee, rental, (car as { with_driver_daily_rate?: number }).with_driver_daily_rate).total} promotion={car.promotion} showNote={false} />
                {car.promotion && <PromoNote promotion={car.promotion} compact part="details" />}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

function shownPrice(car: CarSummary, rental: RentalType): number {
  const daily = priceOf(1, car.daily_rate, car.driver_daily_fee, rental, (car as { with_driver_daily_rate?: number }).with_driver_daily_rate).total
  return daily - percentOff(car.promotion, daily, null)
}
