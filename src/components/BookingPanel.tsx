'use client'

import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from '~nav'
import { asApiError } from '../api/errors'
import { createBooking, getQuote, resendVerification, type CarDetail, type Schemas } from '../api/queries'
import { useAuth } from '../auth/AuthContext'
import { useLocale, useT } from '../i18n/I18nContext'
import { useErrorText } from '../i18n/useErrorText'
import { daysBetween, formatShortDate, overlaps, validateRange } from '../lib/dates'
import { formatRupiah } from '../lib/money'
import { promoDiscount } from '../lib/promotion'
import { priceOf, withDriverRate, type RentalType } from '../lib/rental'
import { useForm } from '../lib/useForm'
import { useResource } from '../lib/useResource'
import { Alert } from './Alert'
import { Button } from './Button'
import { DateRangeFields } from './DateRange'
import { DepositNote } from './DepositNote'
import { PriceSummary } from './PriceSummary'
import { TextField } from './TextField'

type Props = { car: CarDetail; unavailable: Schemas['UnavailableRange'][]; initial: { from: string; to: string; rental?: string } }

export function BookingPanel({ car, unavailable, initial }: Props) {
  const { user } = useAuth()
  const t = useT()
  const locale = useLocale()
  const errorText = useErrorText()
  const navigate = useNavigate()
  const location = useLocation()
  const [failure, setFailure] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [resent, setResent] = useState<string | null>(null)
  const idempotencyKey = useRef(crypto.randomUUID())
  const [appliedCode, setAppliedCode] = useState('')
  const lastQuote = useRef<Schemas['Quote'] | null>(null)

  const form = useForm({ start: initial.from, end: initial.to, rental_type: initial.rental === 'with_driver' ? 'with_driver' : 'self_drive', voucher: '' }, (values) => {
    const problems = validateRange({ start: values.start, end: values.end }, new Date(), locale)
    if (!problems.start && !problems.end && overlaps({ start: values.start, end: values.end }, unavailable)) {
      return { ...problems, end: t('panel.overlap') }
    }
    return problems
  })
  const { start, end, rental_type: rentalType } = form.values

  useEffect(() => {
    idempotencyKey.current = crypto.randomUUID()
  }, [start, end, rentalType, appliedCode])

  const problems = validateRange({ start, end }, new Date(), locale)
  const ready = !problems.start && !problems.end
  const days = ready ? daysBetween(start, end) : 0
  const driverRate = withDriverRate(car)
  const price = ready ? priceOf(days, car.daily_rate, car.driver_daily_fee, rentalType as RentalType, driverRate) : null
  const quoteResource = useResource(
    (signal) =>
      ready ? getQuote(car.slug, { start_date: start, end_date: end, rental_type: rentalType as RentalType, ...(appliedCode ? { voucher_code: appliedCode } : {}) }, signal) : Promise.resolve(null),
    [ready, start, end, rentalType, appliedCode],
  )
  const quote = quoteResource.state.status === 'ready' ? (quoteResource.state.data?.data ?? null) : null
  if (quote) lastQuote.current = quote
  const shownQuote = quote ?? (quoteResource.state.status === 'loading' ? lastQuote.current : null)
  const voucherError = quoteResource.state.status === 'error' ? quoteResource.state.error.fields.voucher_code : undefined
  const estimate = price ? promoDiscount(car.promotion, price.rentalSubtotal + price.driverSubtotal, days) : 0
  const discountAmount = shownQuote ? shownQuote.promotion_discount_amount : estimate
  const voucherAmount = shownQuote ? shownQuote.voucher_discount_amount : 0
  const discountName = shownQuote?.promotion?.name ?? car.promotion?.name ?? ''
  const total = price ? (shownQuote ? shownQuote.total_amount : price.total - estimate) : 0
  const voucherNote = appliedCode && quote && !voucherError ? (quote.voucher ? t('voucher.combined', { code: quote.voucher.code ?? appliedCode, name: quote.promotion?.name ?? '' }) : quote.voucher_applied ? t('voucher.applied', { code: quote.promotion?.code ?? appliedCode }) : t('voucher.notUsed', { code: appliedCode, name: quote.promotion?.name ?? '' })) : null
  const unverified = user !== null && !user.email_verified
  const next = `${location.pathname}?${new URLSearchParams({ from: start, to: end, ...(rentalType === 'with_driver' ? { rental: rentalType } : {}) }).toString()}`

  const submit = form.submit(async (values) => {
    setBusy(true)
    setFailure(null)
    try {
      const booking = await createBooking({ car_id: car.id, rental_type: values.rental_type as RentalType, start_date: values.start, end_date: values.end, ...(appliedCode && !voucherError ? { voucher_code: appliedCode } : {}) }, idempotencyKey.current)
      navigate(`/bookings/${booking.data.id}`)
    } catch (error) {
      const problem = asApiError(error)
      const fields: { start?: string; end?: string; voucher?: string } = {}
      if (problem.fields.start_date) fields.start = problem.fields.start_date
      if (problem.fields.end_date) fields.end = problem.fields.end_date
      if (problem.fields.voucher_code) fields.voucher = problem.fields.voucher_code
      if (Object.keys(fields).length > 0) form.setServerErrors(fields)
      else setFailure(errorText(problem))
    } finally {
      setBusy(false)
    }
  })

  const applyCode = () => setAppliedCode(form.values.voucher.trim())

  const resend = async () => {
    setResent(null)
    try {
      await resendVerification()
      setResent(t('panel.linkSent'))
    } catch (error) {
      setResent(errorText(asApiError(error)))
    }
  }

  return (
    <form className="panel stack" onSubmit={submit} noValidate aria-labelledby="book-title">
      <h2 id="book-title">{t('panel.title')}</h2>
      {unavailable.length > 0 && (
        <div>
          <p className="label">{t('panel.notFree')}</p>
          <ul>
            {unavailable.map((range) => (
              <li key={`${range.start_date}-${range.end_date}`}>
                {t('common.dateRange', { from: formatShortDate(range.start_date, locale), to: formatShortDate(range.end_date, locale) })}
              </li>
            ))}
          </ul>
        </div>
      )}
      <p className="muted">{t('panel.required')}</p>
      <div className="form-row form-row-2">
        <DateRangeFields startLabel={t('catalog.pickup')} endLabel={t('catalog.return')} startField={form.bind('start')} endField={form.bind('end')} onPick={(start, end) => { form.setValue('start', start); form.setValue('end', end) }} blocked={unavailable} months={1} />
      </div>
      <fieldset className="fieldset field">
        <legend>{t('panel.rentalType')}</legend>
        {(['self_drive', 'with_driver'] as const).map((type) => {
          const savings = type === 'with_driver' ? Math.max(0, car.daily_rate - driverRate) : Math.max(0, driverRate - car.daily_rate)
          return (
            <label key={type} className="choice">
              <input type="radio" name="rental_type" value={type} checked={rentalType === type} onChange={() => form.setValue('rental_type', type)} />
              <span>
                {t(`rental.${type}`)}
                <span className="muted"> {type === 'with_driver' ? t('panel.driverFee', { fee: formatRupiah(driverRate) }) : t('panel.selfDriveRate', { fee: formatRupiah(car.daily_rate) })}</span>
                {savings > 0 && (
                  <>
                    {' '}
                    <span className="promo-tag">{t('panel.savePerDay', { amount: formatRupiah(savings) })}</span>
                  </>
                )}
              </span>
            </label>
          )
        })}
        {rentalType === 'with_driver' && <p className="hint">{t('panel.driverNote')}</p>}
      </fieldset>

      <div
        className="stack-small"
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault()
            applyCode()
          }
        }}
      >
        <div className="voucher-row">
          <TextField label={t('voucher.label')} optional autoComplete="off" {...form.bind('voucher')} error={form.bind('voucher').error ?? voucherError} />
          <button type="button" className="btn" onClick={applyCode}>
            {t('voucher.apply')}
          </button>
        </div>
        {voucherNote && (
          <p className="hint" role="status">
            {voucherNote}
          </p>
        )}
      </div>

      {price ? (
        <div className="stack-small">
          <PriceSummary
            price={price}
            dailyRate={rentalType === 'with_driver' && driverRate < car.daily_rate ? driverRate : car.daily_rate}
            driverDailyFee={rentalType === 'with_driver' && driverRate >= car.daily_rate ? driverRate - car.daily_rate : 0}
            rentalType={rentalType as RentalType}
            discount={{ label: t('price.discount', { name: discountName }), amount: discountAmount }}
            voucher={shownQuote?.voucher ? { label: t('price.voucher', { code: shownQuote.voucher.code ?? appliedCode }), amount: voucherAmount } : undefined}
            total={total}
          />
          <p className="muted">{t('common.returnDayFree')}</p>
        </div>
      ) : (
        <p className="muted">{t('panel.choose')}</p>
      )}

      {failure && <Alert kind="error">{failure}</Alert>}
      {unverified && (
        <Alert kind="warning" title={t('panel.verifyTitle')}>
          <p>{t('panel.verifyBody', { email: user?.email ?? '' })}</p>
          <button type="button" className="btn" onClick={resend}>
            {t('panel.sendLink')}
          </button>
          {resent && <p role="status">{resent}</p>}
        </Alert>
      )}

      {rentalType === 'self_drive' && <DepositNote />}
      <p className="muted">{t('panel.hold')}</p>
      <div className="book-bar">
        {price && (
          <p className="book-total">
            <span className="muted">{t('common.total')}</span>
            <span className="book-amount">{formatRupiah(total)}</span>
          </p>
        )}
        {user ? (
          <Button type="submit" className="btn btn-primary" busy={busy} disabled={unverified}>
            {t('panel.book')}
          </Button>
        ) : (
          <Link className="btn btn-primary" to={`/login?next=${encodeURIComponent(next)}`}>
            {t('panel.signInToBook')}
          </Link>
        )}
      </div>
    </form>
  )
}
