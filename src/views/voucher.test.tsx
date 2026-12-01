import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route } from 'react-router-dom'
import { addDays, today } from '../lib/dates'
import { booking, carDetail, signIn } from '../test/data'
import { apiError, json, mockApi, renderApp, resetApp } from '../test/helpers'
import { BookingPage } from './BookingPage'
import { CarPage } from './CarPage'

afterEach(resetApp)

const start = addDays(today(), 20)
const end = addDays(today(), 23)
const route = `/cars/honda-brio-2023?from=${start}&to=${end}`
const flash = { name: 'Flash sale', code: null, discount_type: 'percent', discount_value: 10, ends_at: null, min_days: null }
const welcome = { name: 'Welcome', code: 'WELCOME10', discount_type: 'percent', discount_value: 20, ends_at: null, min_days: null }

const quote = (discount: number, promotion: object | null, voucherApplied = false, voucher: object | null = null, voucherDiscount = 0) => ({
  data: {
    days: 3, daily_rate: 350000, driver_daily_fee: 150000, subtotal_amount: 1050000, discount_amount: discount, total_amount: 1050000 - discount, promotion, voucher, voucher_applied: voucherApplied,
    promotion_discount_amount: discount - voucherDiscount, voucher_discount_amount: voucherDiscount,
  },
})

function show(extra: Record<string, unknown> = {}) {
  const calls = mockApi({
    'GET /cars/honda-brio-2023': json(200, { data: carDetail() }),
    'GET /cars/honda-brio-2023/availability': json(200, { data: { car_id: 'c1', unavailable: [] } }),
    ...extra,
  })
  renderApp(<CarPage />, { route, path: '/cars/:slug', extra: <Route path="/bookings/:id" element={<p>Booking page</p>} /> })
  return calls
}

describe('promotions in the booking panel', () => {
  it('shows the automatic discount from the quote as its own line before the total', async () => {
    show({ 'GET /cars/honda-brio-2023/quote': json(200, quote(105000, flash)) })
    await waitFor(() => expect(screen.getByLabelText('Price')).toHaveTextContent('Discount: Flash sale−Rp 105.000'))
    expect(screen.getByLabelText('Price')).toHaveTextContent('TotalRp 945.000')
  })

  it('applies a code, says it was used and sends it with the booking', async () => {
    signIn()
    const calls = show({
      'GET /cars/honda-brio-2023/quote': (request: Request) => (new URL(request.url).searchParams.get('voucher_code') === 'WELCOME10' ? json(200, quote(210000, welcome, true)) : json(200, quote(0, null))),
      'POST /bookings': json(201, { data: booking() }),
    })
    await userEvent.type(await screen.findByLabelText(/Voucher code/), 'WELCOME10')
    await userEvent.click(screen.getByRole('button', { name: 'Apply code' }))
    expect(await screen.findByText('Code WELCOME10 applied.')).toBeInTheDocument()
    expect(screen.getByLabelText('Price')).toHaveTextContent('TotalRp 840.000')
    await userEvent.click(screen.getByRole('button', { name: 'Book for these dates' }))
    await screen.findByText('Booking page')
    expect(calls.find((call) => call.method === 'POST')?.body).toMatchObject({ voucher_code: 'WELCOME10' })
  })

  it('says the code was not used when an automatic promotion is already bigger', async () => {
    show({ 'GET /cars/honda-brio-2023/quote': json(200, quote(105000, flash, false)) })
    await userEvent.type(await screen.findByLabelText(/Voucher code/), 'SMALL5')
    await userEvent.click(screen.getByRole('button', { name: 'Apply code' }))
    expect(await screen.findByText('Code SMALL5 was not used: Flash sale already gives a bigger discount.')).toBeInTheDocument()
  })

  it('shows the reason next to the field for a bad code and keeps the full price', async () => {
    show({
      'GET /cars/honda-brio-2023/quote': (request: Request) =>
        new URL(request.url).searchParams.get('voucher_code') ? apiError(400, 'invalid_request', 'The request data is invalid', { voucher_code: 'this code does not exist' }) : json(200, quote(0, null)),
    })
    await userEvent.type(await screen.findByLabelText(/Voucher code/), 'NOSUCH')
    await userEvent.click(screen.getByRole('button', { name: 'Apply code' }))
    expect(await screen.findByText('this code does not exist')).toBeInTheDocument()
    expect(screen.getByLabelText('Price')).toHaveTextContent('TotalRp 1.050.000')
  })

  it('applies the code with Enter instead of booking', async () => {
    signIn()
    const calls = show({ 'GET /cars/honda-brio-2023/quote': json(200, quote(0, null)), 'POST /bookings': json(201, { data: booking() }) })
    await userEvent.type(await screen.findByLabelText(/Voucher code/), 'WELCOME10{Enter}')
    await waitFor(() => expect(calls.some((call) => call.path.endsWith('/quote') && call.search.includes('voucher_code=WELCOME10'))).toBe(true))
    expect(calls.some((call) => call.method === 'POST')).toBe(false)
  })
})

describe('a voucher together with a promotion', () => {
  it('shows each discount on its own line and says the two were combined', async () => {
    signIn()
    show({ 'GET /cars/honda-brio-2023/quote': json(200, quote(213150, flash, true, welcome, 108150)) })
    await userEvent.type(await screen.findByLabelText(/Voucher code/), 'WELCOME10')
    await userEvent.click(screen.getByRole('button', { name: 'Apply code' }))
    await waitFor(() => expect(screen.getByLabelText('Price')).toHaveTextContent('Voucher WELCOME10−Rp 108.150'))
    expect(screen.getByLabelText('Price')).toHaveTextContent('Discount: Flash sale−Rp 105.000')
    expect(screen.getByLabelText('Price')).toHaveTextContent('TotalRp 836.850')
    expect(await screen.findByText('Code WELCOME10 applied together with Flash sale.')).toBeInTheDocument()
  })

  it('shows the two discounts of a booking that used both', async () => {
    signIn()
    const both = booking({ discount_amount: 213150, total_amount: 836850, promotion: { name: 'Flash sale', code: null }, voucher: { name: 'Welcome', code: 'WELCOME10' }, voucher_discount_amount: 108150 })
    mockApi({ 'GET /bookings/b1': json(200, { data: both }) })
    renderApp(<BookingPage />, { route: '/bookings/b1', path: '/bookings/:id' })
    await waitFor(() => expect(screen.getByLabelText('Price')).toHaveTextContent('Discount: Flash sale−Rp 105.000'))
    expect(screen.getByLabelText('Price')).toHaveTextContent('Voucher WELCOME10−Rp 108.150')
  })
})
