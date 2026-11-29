import type { CarSummary } from '../api/queries'
import { useLocale, useT } from '../i18n/I18nContext'
import { formatDays } from '../lib/dates'
import { priceOf } from '../lib/rental'
import { PriceSummary } from './PriceSummary'
import { StatusLabel } from './StatusLabel'

const exampleDays = 3

const path = [
  { status: 'held', text: 'info.held' },
  { status: 'confirmed', text: 'info.confirmed' },
  { status: 'cancelled', text: 'info.cancelled' },
] as const

export function CatalogInfo({ car, days }: { car: CarSummary | null; days: number | null }) {
  const t = useT()
  const locale = useLocale()
  const rentalDays = days ?? exampleDays
  return (
    <section className="stack" aria-labelledby="before-you-book">
      <h2 id="before-you-book">{t('info.title')}</h2>
      <div className="preview">
        {car && (
          <div className="panel stack-small">
            <p className="muted">
              {t('info.line', { label: days !== null ? t('info.yourDates') : t('info.example'), car: `${car.brand} ${car.model} ${car.year}`, days: formatDays(rentalDays, locale) })}
            </p>
            <PriceSummary price={priceOf(rentalDays, car.daily_rate, car.driver_daily_fee, 'self_drive')} dailyRate={car.daily_rate} driverDailyFee={car.driver_daily_fee} rentalType="self_drive" />
            <p className="muted">{t('common.returnDayFree')}</p>
          </div>
        )}
        <ol className="path" aria-label={t('info.pathLabel')}>
          {path.map((step) => (
            <li key={step.status}>
              <StatusLabel status={step.status} />
              <p>{t(step.text)}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
