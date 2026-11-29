import { Link } from '~nav'
import type { CarSummary } from '../api/queries'
import { useT } from '../i18n/I18nContext'
import { formatRupiah } from '../lib/money'
import { percentOff } from '../lib/promotion'
import { priceOf, type RentalType } from '../lib/rental'

type Props = { cheapest: CarSummary | null; search: string; rental?: RentalType; days?: number | null }

export function Highlights({ cheapest, search, rental = 'self_drive', days = null }: Props) {
  const t = useT()
  if (!cheapest) return null
  const regularPrice = priceOf(1, cheapest.daily_rate, cheapest.driver_daily_fee, rental).total
  const off = percentOff(cheapest.promotion, regularPrice, days)
  const dailyPrice = regularPrice - off
  return (
    <ul className="tiles" aria-label={t('catalog.highlights')}>
      <li>
        <Link className="tile" to={`/cars/${cheapest.slug}${search}`}>
          <div className="tile-photo">
            {cheapest.thumbnail_url ? <img className="photo" src={cheapest.thumbnail_url} alt="" width="160" height="120" loading="lazy" /> : <span>{t('common.noPhoto')}</span>}
          </div>
          <div className="tile-body">
            <span className="tile-label">{t('catalog.lowestRate')}</span>
            <span className="tile-name">
              {cheapest.brand} {cheapest.model} {cheapest.year}
            </span>
            <span className="tile-price">
              {off > 0 && (
                <>
                  <s className="price-was">
                    <span className="visually-hidden">{t('promo.was')} </span>
                    {formatRupiah(regularPrice)}
                  </s>{' '}
                </>
              )}
              {t('common.perDay', { price: formatRupiah(dailyPrice) })}
              {rental === 'with_driver' ? t('catalog.withDriverSuffix') : ''}
            </span>
          </div>
        </Link>
      </li>
    </ul>
  )
}
