import { useLocale, useT } from '../i18n/I18nContext'
import { formatDateTime } from '../lib/dates'
import { formatRupiah } from '../lib/money'
import { percentOff, type Promotion } from '../lib/promotion'

type Props = { dailyPrice: number; promotion: Promotion | null | undefined; days?: number | null }

export function PromoPrice({ dailyPrice, promotion, days = null }: Props) {
  const t = useT()
  const locale = useLocale()
  const off = percentOff(promotion, dailyPrice, days)
  const details = promotion
    ? [promotion.name, promotion.ends_at && t('promo.until', { when: formatDateTime(promotion.ends_at, locale) }), promotion.min_days && t('promo.minDays', { days: promotion.min_days })].filter(Boolean).join(' · ')
    : ''
  return (
    <div>
      <p className="price-day">
        {off > 0 && (
          <>
            <s className="price-was">
              <span className="visually-hidden">{t('promo.was')} </span>
              {formatRupiah(dailyPrice)}
            </s>{' '}
          </>
        )}
        {t('common.perDay', { price: formatRupiah(dailyPrice - off) })}
      </p>
      {promotion && (
        <p className="promo-line">
          <span className="promo-tag">
            {promotion.discount_type === 'percent' ? t('promo.percentTag', { value: promotion.discount_value }) : t('promo.fixedTag', { amount: formatRupiah(promotion.discount_value) })}
          </span>{' '}
          <span className="muted">{details}</span>
        </p>
      )}
    </div>
  )
}
