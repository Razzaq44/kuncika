'use client'

import { Link, useSearchParams } from '~nav'
import { listBookings, type BookingQuery } from '../api/queries'
import { Pager } from '../components/Pager'
import { SelectField } from '../components/TextField'
import { EmptyState, ErrorState, LoadingState } from '../components/States'
import { StatusLabel, statusText } from '../components/StatusLabel'
import { useLocale, useT } from '../i18n/I18nContext'
import { formatClock, formatDate, formatDays } from '../lib/dates'
import { formatRupiah } from '../lib/money'
import { useResource } from '../lib/useResource'
import { useTitle } from '../lib/useTitle'

const perPage = 10
const statuses = Object.keys(statusText)

export function BookingsPage() {
  const t = useT()
  const locale = useLocale()
  useTitle(t('bookings.title'))
  const [params, setParams] = useSearchParams()
  const status = statuses.includes(params.get('status') ?? '') ? params.get('status')! : ''
  const page = Math.max(1, Number(params.get('page')) || 1)
  const query: BookingQuery = { ...(status ? { status: status as BookingQuery['status'] } : {}), page, per_page: perPage }
  const { state, reload } = useResource((signal) => listBookings(query, signal), [params.toString()])

  const change = (name: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set(name, value)
    else next.delete(name)
    if (name !== 'page') next.delete('page')
    setParams(next)
  }

  return (
    <div className="stack-large">
      <h1>{t('bookings.title')}</h1>
      <div className="form-narrow">
        <SelectField
          label={t('bookings.show')}
          name="status"
          value={status}
          options={[{ value: '', label: t('bookings.all') }, ...statuses.map((value) => ({ value, label: t(`status.${value as keyof typeof statusText}`) }))]}
          onChange={(value) => change('status', value)}
        />
      </div>
      {state.status === 'loading' && <LoadingState label={t('bookings.loading')} />}
      {state.status === 'error' && <ErrorState title={t('bookings.loadError')} error={state.error} onRetry={reload} />}
      {state.status === 'ready' && state.data.data.length === 0 && (
        <EmptyState
          title={status ? t('bookings.emptyStatus') : t('bookings.empty')}
          action={
            status ? (
              <button type="button" className="btn" onClick={() => change('status', '')}>
                {t('bookings.showAll')}
              </button>
            ) : (
              <Link className="btn btn-primary" to="/">
                {t('common.findCar')}
              </Link>
            )
          }
        >
          {status ? t('bookings.emptyStatusHint') : t('bookings.emptyHint')}
        </EmptyState>
      )}
      {state.status === 'ready' && state.data.data.length > 0 && (
        <div className="stack">
          <ul className="booking-list">
            {state.data.data.map((booking) => (
              <li key={booking.id} className="booking-row">
                <div className="slip">
                  <span className="mono">{booking.code}</span>
                  <span>
                    {t('bookings.dates', { from: formatDate(booking.start_date, locale), to: formatDate(booking.end_date, locale), days: formatDays(booking.days, locale) })}
                  </span>
                </div>
                <h2>
                  {booking.car.brand} {booking.car.model}
                </h2>
                <div className="row">
                  <StatusLabel status={booking.status} />
                  <span>{formatRupiah(booking.total_amount)}</span>
                </div>
                {booking.status === 'held' && booking.hold_expires_at && <p>{t('bookings.payBefore', { time: formatClock(booking.hold_expires_at) })}</p>}
                <p>
                  <Link className="btn" to={`/bookings/${booking.id}`} aria-label={t('bookings.viewLabel', { code: booking.code })}>
                    {t('bookings.view')}
                  </Link>
                </p>
              </li>
            ))}
          </ul>
          <Pager page={state.data.meta.page} perPage={state.data.meta.per_page} total={state.data.meta.total} onPage={(next) => change('page', next > 1 ? String(next) : '')} />
        </div>
      )}
    </div>
  )
}
