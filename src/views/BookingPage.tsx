'use client'

import { useEffect, useState } from 'react'
import { Link, useParams } from '~nav'
import { asApiError } from '../api/errors'
import { cancelBooking, getBooking, payBooking, type BookingDetail } from '../api/queries'
import { Alert } from '../components/Alert'
import { Button } from '../components/Button'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { HoldClock } from '../components/HoldClock'
import { PriceSummary } from '../components/PriceSummary'
import { PageHead } from '../components/PageHead'
import { ErrorState, LoadingState } from '../components/States'
import { StatusLabel, statusText } from '../components/StatusLabel'
import { photoSrcSet } from '../lib/photo'
import { useLocale, useT } from '../i18n/I18nContext'
import { useErrorText } from '../i18n/useErrorText'
import { formatDate, formatDateTime, formatDays } from '../lib/dates'
import { formatRupiah } from '../lib/money'
import { priceOf } from '../lib/rental'
import { useResource } from '../lib/useResource'
import { useTitle } from '../lib/useTitle'

export function BookingPage() {
  const { id = '' } = useParams()
  const t = useT()
  const { state, reload, refresh } = useResource((signal) => getBooking(id, signal), [id])
  useTitle(state.status === 'ready' ? t('booking.title', { code: state.data.data.code }) : t('booking.titleShort'))

  const held = state.status === 'ready' && state.data.data.status === 'held'
  useEffect(() => {
    if (!held) return
    const timer = setInterval(refresh, 5000)
    return () => clearInterval(timer)
  }, [held, refresh])

  if (state.status === 'loading') return <LoadingState label={t('booking.loading')} />
  if (state.status === 'error') {
    return (
      <div className="stack">
        <ErrorState title={state.error.status === 404 ? t('booking.notFound') : t('booking.loadError')} error={state.error} onRetry={state.error.status === 404 ? undefined : reload} />
        <p>
          <Link to="/bookings">{t('booking.back')}</Link>
        </p>
      </div>
    )
  }
  return <BookingDetailView booking={state.data.data} refresh={refresh} />
}

function BookingDetailView({ booking, refresh }: { booking: BookingDetail; refresh: () => void }) {
  const t = useT()
  const locale = useLocale()
  const errorText = useErrorText()
  const [working, setWorking] = useState<'pay' | 'cancel' | null>(null)
  const [failure, setFailure] = useState<string | null>(null)
  const [confirming, setConfirming] = useState(false)
  const [outcome, setOutcome] = useState<string | null>(null)
  const paid = booking.payment?.status === 'paid'
  const price = priceOf(booking.days, booking.daily_rate, booking.driver_daily_fee, booking.rental_type)

  const pay = async () => {
    setWorking('pay')
    setFailure(null)
    try {
      const result = await payBooking(booking.id)
      window.location.assign(result.data.redirect_url)
    } catch (error) {
      setFailure(errorText(asApiError(error)))
      setWorking(null)
      refresh()
    }
  }

  const cancel = async () => {
    setWorking('cancel')
    setFailure(null)
    try {
      const result = await cancelBooking(booking.id)
      const refund = result.data.refund_amount
      if (!paid) setOutcome(t('booking.outcomeUnpaid'))
      else if (refund > 0) setOutcome(t('booking.outcomeRefund', { amount: formatRupiah(refund) }))
      else setOutcome(t('booking.outcomeNoRefund'))
      setConfirming(false)
      refresh()
    } catch (error) {
      setFailure(errorText(asApiError(error)))
      setConfirming(false)
    } finally {
      setWorking(null)
    }
  }

  const cancelButton = (
    <button type="button" className="btn btn-danger" onClick={() => setConfirming(true)} disabled={working !== null}>
      {t('booking.cancel')}
    </button>
  )

  return (
    <div className="stack-large">
      <PageHead to="/bookings" label={t('nav.bookings')} backLabel={t('booking.back')} step={booking.status === 'held' ? 2 : booking.status === 'confirmed' ? 4 : undefined} />

      {outcome && <Alert kind="success">{outcome}</Alert>}
      {failure && <Alert kind="error">{failure}</Alert>}

      <div className="detail booking-detail">
          <section className="booking-hero" aria-labelledby="booking-title">
            <div className="booking-hero-photo">
              {booking.car.thumbnail_url ? (
                <img className="photo" src={booking.car.thumbnail_url} srcSet={photoSrcSet(booking.car.thumbnail_url, [500])} sizes="(min-width: 1024px) 55vw, 100vw" alt="" width="640" height="480" />
              ) : (
                <div className="photo-empty">
                  <span>{t('common.noPhoto')}</span>
                </div>
              )}
            </div>
            <div className="booking-hero-body">
              <div className="booking-top">
                <StatusLabel status={booking.status} />
                <span className="mono">{booking.code}</span>
              </div>
              <h1 id="booking-title">
                {booking.car.brand} {booking.car.model}
              </h1>
              <p className="booking-dates">{t('booking.dates', { from: formatDate(booking.start_date, locale), to: formatDate(booking.end_date, locale) })}</p>
            </div>
          </section>

        <div className="stack detail-aside">
          {booking.status === 'held' && booking.hold_expires_at && (
            <div className="panel stack">
              <h2>{t('booking.payTitle')}</h2>
              <HoldClock until={booking.hold_expires_at} onExpire={refresh} />
              <p className="muted">{t('booking.released')}</p>
              <div className="row row-end">
                {cancelButton}
                <Button type="button" className="btn btn-primary" onClick={pay} busy={working === 'pay'} disabled={working !== null}>
                  {t('booking.pay', { amount: formatRupiah(booking.total_amount) })}
                </Button>
              </div>
            </div>
          )}
          {booking.status === 'confirmed' && (
            <>
              <Alert kind="success" title={t('booking.receivedTitle')}>
                {t('booking.received', { code: booking.code })}
              </Alert>
              <div className="row row-end">{cancelButton}</div>
            </>
          )}
          {(booking.status === 'cancelled' || booking.status === 'expired') && !outcome && (
            <Alert kind="warning" title={t(`status.${booking.status}`)}>
              {booking.status === 'expired' ? t('booking.expiredNote') : t('booking.cancelledNote')}
            </Alert>
          )}
        </div>
        <div className="stack booking-rest">
          <section className="stack" aria-labelledby="details">
            <h2 id="details">{t('booking.details')}</h2>
            <dl className="facts">
              <div>
                <dt>{t('booking.rental')}</dt>
                <dd>{t('booking.rentalValue', { type: t(`rental.${booking.rental_type}`), days: formatDays(booking.days, locale) })}</dd>
              </div>
              <div>
                <dt>{t('booking.payment')}</dt>
                <dd>
                  {booking.payment ? t(`payment.${booking.payment.status}`) : t('booking.noPayment')}
                  {booking.payment && booking.payment.refund_amount > 0 && t('booking.refundSuffix', { amount: formatRupiah(booking.payment.refund_amount) })}
                </dd>
              </div>
              {booking.driver && (
                <div>
                  <dt>{t('booking.driver')}</dt>
                  <dd>
                    {booking.driver.full_name}, {booking.driver.phone}
                  </dd>
                </div>
              )}
            </dl>
            <div className="panel">
              <PriceSummary
                price={price}
                dailyRate={booking.daily_rate}
                driverDailyFee={booking.driver_daily_fee}
                rentalType={booking.rental_type}
                discount={booking.promotion ? { label: t('price.discount', { name: booking.promotion.name }), amount: booking.discount_amount - booking.voucher_discount_amount } : undefined}
                voucher={booking.voucher ? { label: t('price.voucher', { code: booking.voucher.code ?? booking.voucher.name }), amount: booking.voucher_discount_amount } : undefined}
                total={booking.total_amount}
              />
            </div>
          </section>

          {booking.events.length > 0 && (
            <section className="stack-small" aria-labelledby="history">
              <h2 id="history">{t('booking.history')}</h2>
              <ul>
                {booking.events.map((event) => (
                  <li key={`${event.created_at}-${event.to_status}`}>
                    {formatDateTime(event.created_at, locale)} · {event.to_status in statusText ? t(`status.${event.to_status as keyof typeof statusText}`) : event.to_status}
                    {event.note ? ` · ${event.note}` : ''}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

      </div>
      <ConfirmDialog open={confirming} title={t('booking.cancelTitle', { code: booking.code })} confirmLabel={t('booking.cancelConfirm')} keepLabel={t('booking.cancelKeep')} busy={working === 'cancel'} onConfirm={cancel} onClose={() => !working && setConfirming(false)}>
        {paid ? t('booking.cancelPaid') : t('booking.cancelUnpaid')}
      </ConfirmDialog>
    </div>
  )
}
