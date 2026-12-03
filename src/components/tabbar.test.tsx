import { cleanup, screen, within } from '@testing-library/react'
import { signIn } from '../test/data'
import { mockApi, renderApp, resetApp } from '../test/helpers'
import { Layout } from './Layout'
import { showsTabBar } from './TabBar'

afterEach(resetApp)

function show(route: string) {
  renderApp(
    <Layout>
      <p>Page</p>
    </Layout>,
    { route },
  )
}

const tabs = () => within(screen.queryByRole('navigation', { name: 'Sections' }) as HTMLElement)

describe('the tab bar', () => {
  it('keeps the same five items for a visitor and a customer, with Cars in the middle', () => {
    mockApi({})
    show('/')
    expect(tabs().getAllByRole('link').map((link) => link.textContent)).toEqual(['Help', 'Bookings', 'Cars', 'Promo', 'Settings'])
    expect(tabs().getByRole('link', { name: 'Cars' })).toHaveClass('tab-center')
    cleanup()
    resetApp()
    signIn()
    mockApi({})
    show('/')
    expect(tabs().getAllByRole('link').map((link) => link.textContent)).toEqual(['Help', 'Bookings', 'Cars', 'Promo', 'Settings'])
  })

  it('marks the current section and gives every tab an icon with a visible word', () => {
    signIn()
    mockApi({})
    show('/bookings')
    const current = tabs().getByRole('link', { name: 'Bookings' })
    expect(current).toHaveAttribute('aria-current', 'page')
    expect(tabs().getByRole('link', { name: 'Cars' })).not.toHaveAttribute('aria-current')
    for (const link of tabs().getAllByRole('link')) expect(link.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })

  it('is left out of the task pages, where the page has its own way back', () => {
    mockApi({})
    for (const route of ['/cars/honda-brio-2023', '/bookings/b1', '/login', '/register', '/forgot-password']) {
      expect(showsTabBar(route)).toBe(false)
    }
    show('/login')
    expect(screen.queryByRole('navigation', { name: 'Sections' })).not.toBeInTheDocument()
  })

  it('adds room under the footer only where the bar shows', () => {
    mockApi({})
    show('/help')
    expect(document.querySelector('footer')).toHaveAttribute('data-tabs')
  })
})
