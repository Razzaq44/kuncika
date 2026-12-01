import { screen, within } from '@testing-library/react'
import { signIn } from '../test/data'
import { mockApi, renderApp, resetApp } from '../test/helpers'
import { BrandProvider } from '../lib/BrandContext'
import { Layout } from './Layout'

afterEach(resetApp)

function show() {
  renderApp(
    <Layout>
      <p>Page</p>
    </Layout>,
  )
  return within(screen.getByRole('navigation', { name: 'Main' }))
}

describe('the header', () => {
  it('puts the destinations first and the account last', () => {
    signIn()
    mockApi({})
    const nav = show()
    const links = nav.getAllByRole('link').map((link) => link.textContent)
    expect(links).toEqual(['Cars', 'My bookings', 'Help', 'Account'])
  })

  it('gives the account link an icon and keeps its name for screen readers', () => {
    signIn()
    mockApi({})
    const account = show().getByRole('link', { name: 'Account' })
    expect(account.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
    expect(account).toHaveAttribute('href', '/account')
  })

  it('shows one sign in link at the end for a visitor and leaves creating an account to the sign in page', () => {
    mockApi({})
    const nav = show()
    const links = nav.getAllByRole('link').map((link) => link.textContent)
    expect(links.at(-1)).toBe('Sign in')
    expect(nav.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login')
    expect(nav.queryByRole('link', { name: 'Create account' })).not.toBeInTheDocument()
    expect(nav.queryByRole('link', { name: 'Account' })).not.toBeInTheDocument()
  })
})

describe('the footer', () => {
  it('says whose software the storefront runs on when the header carries the partner name', () => {
    mockApi({})
    renderApp(
      <BrandProvider name="Acme Rentals">
        <Layout>
          <p>Page</p>
        </Layout>
      </BrandProvider>,
    )
    expect(within(screen.getByRole('contentinfo')).getByText('Powered by Kuncika')).toBeInTheDocument()
    expect(within(screen.getByRole('banner')).getByText('Acme Rentals')).toBeInTheDocument()
  })

  it('does not repeat the product name when the header already is the product name', () => {
    mockApi({})
    show()
    expect(screen.queryByText('Powered by Kuncika')).not.toBeInTheDocument()
  })
})
