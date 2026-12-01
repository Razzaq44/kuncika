import { useLocale, useT } from '../i18n/I18nContext'
import { formatDays } from '../lib/dates'
import { formatRupiah } from '../lib/money'
import type { Price, RentalType } from '../lib/rental'

type Props = { price: Price; dailyRate: number; driverDailyFee: number; rentalType: RentalType; discount?: { label: string; amount: number }; voucher?: { label: string; amount: number }; total?: number }

export function PriceSummary({ price, dailyRate, driverDailyFee, rentalType, discount, voucher, total = price.total }: Props) {
  const t = useT()
  const days = formatDays(price.days, useLocale())
  return (
    <div className="sum" aria-label={t('common.price')}>
      <div className="sum-line">
        <span>
          {t('price.carDays', { days, rate: formatRupiah(dailyRate) })}
        </span>
        <span>{formatRupiah(price.rentalSubtotal)}</span>
      </div>
      {rentalType === 'with_driver' && (
        <div className="sum-line">
          <span>
            {t('price.driverDays', { days, fee: formatRupiah(driverDailyFee) })}
          </span>
          <span>{formatRupiah(price.driverSubtotal)}</span>
        </div>
      )}
      {discount && discount.amount > 0 && (
        <div className="sum-line sum-discount">
          <span>{discount.label}</span>
          <span>−{formatRupiah(discount.amount)}</span>
        </div>
      )}
      {voucher && voucher.amount > 0 && (
        <div className="sum-line sum-discount">
          <span>{voucher.label}</span>
          <span>−{formatRupiah(voucher.amount)}</span>
        </div>
      )}
      <div className="sum-line sum-total">
        <span>{t('common.total')}</span>
        <span>{formatRupiah(total)}</span>
      </div>
    </div>
  )
}
