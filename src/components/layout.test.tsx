import { screen, within } from '@testing-library/react'
import { signIn } from '../test/data'
import { mockApi, renderApp, resetApp } from '../test/helpers'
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

  it('shows sign in and create account at the end for a visitor', () => {
    mockApi({})
    const nav = show()
    const links = nav.getAllByRole('link').map((link) => link.textContent)
    expect(links.slice(-2)).toEqual(['Sign in', 'Create account'])
    expect(nav.queryByRole('link', { name: 'Account' })).not.toBeInTheDocument()
  })
})
