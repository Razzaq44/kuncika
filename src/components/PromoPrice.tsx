import { useT } from '../i18n/I18nContext'
import { formatRupiah } from '../lib/money'
import { percentOff, timeLeft, type Promotion } from '../lib/promotion'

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

export function PromoNote({ promotion, compact = false, part = 'all' }: { promotion: Promotion; compact?: boolean; part?: 'all' | 'tag' | 'details' }) {
  const t = useT()
  const left = promotion.flash_sale ? timeLeft(promotion.ends_at) : null
  const details = [
    compact ? null : promotion.name,
    promotion.min_days && t('promo.minDays', { days: promotion.min_days }),
    left && t(left.key, { n: left.n }),
    promotion.flash_sale && promotion.left !== null && t('promo.left', { n: promotion.left }),
  ]
    .filter(Boolean)
    .join(' · ')
  const tag = (
    <span className="promo-tag" data-flash={promotion.flash_sale || undefined}>
      {promotion.flash_sale && (
        <>
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z" />
          </svg>
          <span>{t('promo.flash')}</span>
        </>
      )}
      {promotion.discount_type === 'percent' ? t('promo.percentTag', { value: promotion.discount_value }) : t('promo.fixedTag', { amount: formatRupiah(promotion.discount_value) })}
    </span>
  )
  if (part === 'tag') return tag
  if (part === 'details') return details ? <p className="promo-line muted">{details}</p> : null
  return (
    <p className="promo-line">
      {tag} <span className="muted">{details}</span>
    </p>
  )
}
