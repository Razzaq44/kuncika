import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { car, list, signIn } from '../test/data'
import { mockApi, renderApp, resetApp } from '../test/helpers'
import { PromoPage } from './PromoPage'
import { SettingsPage } from './SettingsPage'

afterEach(resetApp)

describe('the settings page', () => {
  it('offers sign in, a new account and help to a visitor', async () => {
    mockApi({})
    renderApp(<SettingsPage />)
    expect(await screen.findByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login')
    expect(screen.getByRole('link', { name: 'Create an account' })).toHaveAttribute('href', '/register')
    expect(screen.getByRole('link', { name: 'Help and answers about renting' })).toHaveAttribute('href', '/help')
  })

  it('offers the account and help to a customer', async () => {
    signIn()
    mockApi({})
    renderApp(<SettingsPage />)
    expect(await screen.findByRole('link', { name: 'Your account' })).toHaveAttribute('href', '/account')
    expect(screen.queryByRole('link', { name: 'Sign in' })).not.toBeInTheDocument()
  })
})

describe('the promo page', () => {
  const promo = { name: 'Sale', code: null, discount_type: 'percent' as const, discount_value: 10, ends_at: null, min_days: null, flash_sale: false, left: null }
  const flash = car({ id: 'c1', slug: 'honda-brio-2023', promotion: { ...promo, flash_sale: true } })
  const other = car({ id: 'c2', slug: 'toyota-agya-2023', brand: 'Toyota', model: 'Agya', promotion: promo })

  it('lists the flash sale first and the other promotions under it', async () => {
    const calls = mockApi({ 'GET /cars': list([other, flash]) })
    renderApp(<PromoPage />)
    await screen.findByRole('heading', { name: 'Honda Brio 2023' })
    expect(calls[0].search).toContain('on_promo=true')
    expect(calls[0].search).toContain('sort=price_asc')
    const sections = screen.getAllByRole('region').map((region) => region.getAttribute('aria-labelledby'))
    expect(sections).toEqual(['promo-flash', 'promo-others'])
    expect(within(screen.getByRole('region', { name: 'Flash sale' })).getByRole('heading', { name: 'Honda Brio 2023' })).toBeInTheDocument()
    expect(within(screen.getByRole('region', { name: 'Other promotions' })).getByRole('heading', { name: 'Toyota Agya 2023' })).toBeInTheDocument()
  })

  it('asks again with the chosen type and order', async () => {
    const calls = mockApi({ 'GET /cars': list([flash]) })
    renderApp(<PromoPage />)
    await screen.findByRole('heading', { name: 'Honda Brio 2023' })
    await userEvent.click(screen.getByRole('button', { name: 'SUV' }))
    await userEvent.selectOptions(screen.getByLabelText('Order by'), 'price_desc')
    await waitFor(() => expect(calls.at(-1)?.search).toContain('sort=price_desc'))
    expect(calls.at(-1)?.search).toContain('category=suv')
  })

  it('says when no promotion is running', async () => {
    mockApi({ 'GET /cars': list([]) })
    renderApp(<PromoPage />)
    expect(await screen.findByRole('heading', { name: 'No promotion is running right now' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'See all cars' })).toHaveAttribute('href', '/')
  })
})
