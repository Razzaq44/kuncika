import { Link } from '~nav'
import type { CarSummary } from '../api/queries'
import { useT } from '../i18n/I18nContext'
import { formatRupiah } from '../lib/money'
import { priceOf, type RentalType } from '../lib/rental'

type Props = { cheapest: CarSummary | null; search: string; rental?: RentalType }

export function Highlights({ cheapest, search, rental = 'self_drive' }: Props) {
  const t = useT()
  if (!cheapest) return null
  const dailyPrice = priceOf(1, cheapest.daily_rate, cheapest.driver_daily_fee, rental).total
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
              {t('common.perDay', { price: formatRupiah(dailyPrice) })}
              {rental === 'with_driver' ? t('catalog.withDriverSuffix') : ''}
            </span>
          </div>
        </Link>
      </li>
    </ul>
  )
}
