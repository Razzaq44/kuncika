import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderApp, resetApp } from '../test/helpers'
import { Layout } from '../components/Layout'
import { HelpPage } from './HelpPage'

afterEach(resetApp)

describe('the help page', () => {
  it('groups the questions under headings and says the text is a sample', () => {
    renderApp(<HelpPage />, { route: '/help' })
    expect(screen.getByRole('heading', { level: 1, name: 'Help' })).toBeInTheDocument()
    expect(screen.getByText(/sample help text/)).toBeInTheDocument()
    for (const name of ['Booking and paying', 'Price', 'Cancelling and refunds', 'Pickup and the road']) {
      expect(screen.getByRole('heading', { level: 2, name })).toBeInTheDocument()
    }
  })

  it('states the rules that come from the service, in numbers', async () => {
    renderApp(<HelpPage />, { route: '/help' })
    await userEvent.click(screen.getByText('How does booking work?'))
    expect(screen.getByText(/15 minutes while you pay/)).toBeVisible()
    await userEvent.click(screen.getByText('Can I cancel my booking?'))
    expect(screen.getByText(/100% back when at least 3 days remain before pickup/)).toBeVisible()
    await userEvent.click(screen.getByText('What if I return the car late?'))
    expect(screen.getByText(/1\.5 times the daily price/)).toBeVisible()
  })

  it('lists the public pages the general facts come from, each as a link', () => {
    renderApp(<HelpPage />, { route: '/help' })
    const sources = within(screen.getByRole('region', { name: 'Where the general facts come from' }))
    expect(sources.getAllByRole('link')).toHaveLength(4)
    expect(sources.getByRole('link', { name: /Grab/ })).toHaveAttribute('href', 'https://www.grab.com/id/driver/drive/rentals/')
  })

  it('is reachable from the header and the footer', () => {
    renderApp(
      <Layout>
        <p>Page</p>
      </Layout>,
      { route: '/' },
    )
    expect(within(screen.getByRole('navigation', { name: 'Main' })).getByRole('link', { name: 'Help' })).toHaveAttribute('href', '/help')
    expect(screen.getByRole('link', { name: 'Questions about renting? See the help page.' })).toHaveAttribute('href', '/help')
  })
})
