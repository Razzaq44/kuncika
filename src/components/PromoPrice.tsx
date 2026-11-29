import { useLocale, useT } from '../i18n/I18nContext'
import { formatDateTime } from '../lib/dates'
import { formatRupiah } from '../lib/money'
import { percentOff, type Promotion } from '../lib/promotion'

type Props = { dailyPrice: number; promotion: Promotion | null | undefined; days?: number | null; showNote?: boolean }

export function PromoPrice({ dailyPrice, promotion, days = null, showNote = true }: Props) {
  const t = useT()
  const off = percentOff(promotion, dailyPrice, days)
  return (
    <div>
      <p className="price-day">
        {off > 0 && (
          <>
            <s className="price-was">
              <span className="visually-hidden">{t('promo.was')} </span>
              {formatRupiah(dailyPrice)}
            </s>
          </>
        )}
        <span className="price-now">{t('common.perDay', { price: formatRupiah(dailyPrice - off) })}</span>
      </p>
      {showNote && promotion && <PromoNote promotion={promotion} />}
    </div>
  )
}

export function PromoNote({ promotion, compact = false }: { promotion: Promotion; compact?: boolean }) {
  const t = useT()
  const locale = useLocale()
  const details = [compact ? null : promotion.name, promotion.ends_at && t('promo.until', { when: formatDateTime(promotion.ends_at, locale) }), promotion.min_days && t('promo.minDays', { days: promotion.min_days })].filter(Boolean).join(' · ')
  return (
    <p className="promo-line">
      <span className="promo-tag">
        {promotion.discount_type === 'percent' ? t('promo.percentTag', { value: promotion.discount_value }) : t('promo.fixedTag', { amount: formatRupiah(promotion.discount_value) })}
      </span>{' '}
      <span className="muted">{details}</span>
    </p>
  )
}
