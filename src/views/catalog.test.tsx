import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { addDays, today } from '../lib/dates'
import { car, list } from '../test/data'
import { apiError, mockApi, renderApp, resetApp } from '../test/helpers'
import { CatalogPage } from './CatalogPage'

afterEach(resetApp)

const start = addDays(today(), 20)
const end = addDays(today(), 23)

describe('the catalog', () => {
  it('lists the cars with their daily price and a link to each', async () => {
    mockApi({ 'GET /cars': list([car(), car({ id: 'c2', slug: 'toyota-agya-2023', brand: 'Toyota', model: 'Agya', thumbnail_url: 'https://img.example/agya.jpg', daily_rate: 300000 })]) })
    renderApp(<CatalogPage />)
    expect(await screen.findByRole('heading', { name: 'Honda Brio 2023' })).toBeInTheDocument()
    expect(screen.getByText('Rp 350.000 / day')).toBeInTheDocument()
    expect(screen.getByText('2 cars')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Honda Brio 2023/ })).toHaveAttribute('href', '/cars/honda-brio-2023')
    expect(screen.getAllByText('No photo yet')).toHaveLength(1)
    expect(document.querySelectorAll('.car-photo')).toHaveLength(2)
    expect(document.querySelector('img[src="https://img.example/agya.jpg"]')).toHaveAttribute('alt', '')
  })

  it('makes the chosen dates the headline and asks the API for cars free in that range', async () => {
    const calls = mockApi({ 'GET /cars': list([car()]) })
    renderApp(<CatalogPage />, { route: `/?from=${start}&to=${end}` })
    expect(await screen.findByRole('heading', { level: 1 })).toHaveAccessibleName(`Cars free from ${start} to ${end}`)
    expect(screen.getByText(/3 days\. These cars are free/)).toBeInTheDocument()
    await screen.findByText('Honda Brio 2023')
    expect(calls[0].search).toContain(`from=${start}`)
    expect(calls[0].search).toContain(`to=${end}`)
    expect(screen.getByText('Rp 1.050.000 for 3 days')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Honda Brio/ })).toHaveAttribute('href', `/cars/honda-brio-2023?from=${start}&to=${end}`)
    expect(screen.getByText('1 car free for these dates')).toBeInTheDocument()
  })

  it('asks for dates when none are chosen and says availability is not checked yet', async () => {
    const calls = mockApi({ 'GET /cars': list([car()]) })
    renderApp(<CatalogPage />)
    expect(await screen.findByRole('heading', { level: 1, name: 'Choose your dates' })).toBeInTheDocument()
    expect(screen.getByText(/Until then every car is listed/)).toBeInTheDocument()
    await screen.findByText('Honda Brio 2023')
    expect(calls[0].search).not.toContain('from=')
  })

  it('ignores dates in the address that are not a rental period and says so', async () => {
    const calls = mockApi({ 'GET /cars': list([car()]) })
    renderApp(<CatalogPage />, { route: '/?from=2020-01-01&to=2020-01-05' })
    expect(await screen.findByText(/ignored/)).toBeInTheDocument()
    await screen.findByText('Honda Brio 2023')
    expect(calls[0].search).not.toContain('from=')
  })

  it('tells the visitor what to do when no car is free, and offers to clear the filters', async () => {
    mockApi({ 'GET /cars': list([]) })
    renderApp(<CatalogPage />, { route: `/?from=${start}&to=${end}` })
    expect(await screen.findByRole('heading', { name: 'No car is free on these dates' })).toBeInTheDocument()
    expect(screen.getByText(/Try other dates/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Clear the filters' })).toBeInTheDocument()
  })

  it('says which filter combination found nothing when no dates are chosen', async () => {
    mockApi({ 'GET /cars': list([]) })
    renderApp(<CatalogPage />, { route: '/?category=luxury' })
    expect(await screen.findByRole('heading', { name: 'No car matches these filters' })).toBeInTheDocument()
  })

  it('shows what failed and lets the visitor try again', async () => {
    let attempts = 0
    mockApi({ 'GET /cars': () => (++attempts === 1 ? apiError(500, 'internal', 'boom') : new Response(JSON.stringify(list([car()])), { status: 200 })) })
    renderApp(<CatalogPage />)
    const alert = await screen.findByRole('alert')
    expect(within(alert).getByText('We could not load the cars')).toBeInTheDocument()
    expect(alert).toHaveTextContent('Something went wrong on our side')
    expect(alert).not.toHaveTextContent('boom')
    await userEvent.click(within(alert).getByRole('button', { name: 'Try again' }))
    expect(await screen.findByText('Honda Brio 2023')).toBeInTheDocument()
  })

  it('shows a loading message while the cars arrive', () => {
    mockApi({ 'GET /cars': () => new Promise<Response>(() => undefined) as unknown as Response })
    renderApp(<CatalogPage />)
    expect(screen.getByRole('status')).toHaveTextContent('Looking for cars')
  })

  it('keeps the filters folded on a narrow screen until one is in use', async () => {
    mockApi({ 'GET /cars': list([car()]) })
    renderApp(<CatalogPage />)
    await screen.findByText('Honda Brio 2023')
    expect(screen.getByRole('button', { name: /^(Show|Hide) filters( \(\d+\))?$/ })).toHaveAttribute('aria-expanded', 'false')
    expect(document.getElementById('filter-body')).toHaveAttribute('data-open', 'false')
  })

  it('opens the filters when one is set in the address and sends it to the API', async () => {
    const calls = mockApi({ 'GET /cars': list([car()]) })
    renderApp(<CatalogPage />, { route: '/?category=suv&transmission=manual&seats_min=7&price_min=300000&price_max=900000&sort=price_asc' })
    await screen.findByText('Honda Brio 2023')
    expect(screen.getByRole('button', { name: /^(Show|Hide) filters( \(\d+\))?$/ })).toHaveAttribute('aria-expanded', 'true')
    for (const part of ['category=suv', 'transmission=manual', 'seats_min=7', 'price_min=300000', 'price_max=900000', 'sort=price_asc']) expect(calls[0].search).toContain(part)
    expect(screen.getByRole('button', { name: 'SUV' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByLabelText('Seats, at least')).toHaveValue(7)
  })

  it('opens and closes the folded filters with the Filters button', async () => {
    mockApi({ 'GET /cars': list([car()]) })
    renderApp(<CatalogPage />)
    await screen.findByText('Honda Brio 2023')
    await userEvent.click(screen.getByRole('button', { name: /^(Show|Hide) filters( \(\d+\))?$/ }))
    expect(screen.getByRole('button', { name: /^(Show|Hide) filters( \(\d+\))?$/ })).toHaveAttribute('aria-expanded', 'true')
    expect(document.getElementById('filter-body')).toHaveAttribute('data-open', 'true')
    await userEvent.click(screen.getByRole('button', { name: /^(Show|Hide) filters( \(\d+\))?$/ }))
    expect(document.getElementById('filter-body')).toHaveAttribute('data-open', 'false')
  })

  it('lists the active panel filters as chips and removes one without touching the others', async () => {
    const calls = mockApi({ 'GET /cars': list([car()]) })
    renderApp(<CatalogPage />, { route: '/?transmission=manual&seats_min=7&price_min=300000&price_max=500000&sort=price_asc' })
    const chips = within(await screen.findByRole('list', { name: 'Active filters' }))
    expect(chips.getAllByRole('button').map((chip) => chip.textContent)).toEqual(['Manual', '7+ seats', 'Rp 300.000 to Rp 500.000'])
    await userEvent.click(chips.getByRole('button', { name: 'Remove filter: Rp 300.000 to Rp 500.000' }))
    await waitFor(() => expect(calls.at(-1)?.search).not.toMatch(/price_(min|max)/))
    expect(calls.at(-1)?.search).toContain('transmission=manual')
    expect(calls.at(-1)?.search).toContain('seats_min=7')
    expect(calls.at(-1)?.search).toContain('sort=price_asc')
  })

  it('shows no chip list when no panel filter is active', async () => {
    mockApi({ 'GET /cars': list([car()]) })
    renderApp(<CatalogPage />)
    await screen.findByText('Honda Brio 2023')
    expect(screen.queryByRole('list', { name: 'Active filters' })).not.toBeInTheDocument()
  })

  it('shows how many panel filters are active on the toggle', async () => {
    mockApi({ 'GET /cars': list([car()]) })
    renderApp(<CatalogPage />, { route: '/?category=suv&transmission=manual&seats_min=7&sort=price_asc' })
    expect(await screen.findByRole('button', { name: 'Hide filters (3)' })).toBeInTheDocument()
  })

  it('applies the filters together with the dates from either form', async () => {
    const calls = mockApi({ 'GET /cars': list([car()]) })
    renderApp(<CatalogPage />)
    await screen.findByText('Honda Brio 2023')
    await userEvent.selectOptions(screen.getByLabelText('Transmission'), 'manual')
    await waitFor(() => expect(calls.at(-1)?.search).toContain('transmission=manual'))
  })

  it('applies the order as soon as it is chosen', async () => {
    const calls = mockApi({ 'GET /cars': list([car()]) })
    renderApp(<CatalogPage />)
    await screen.findByText('Honda Brio 2023')
    await userEvent.selectOptions(screen.getByLabelText('Order by'), 'price_asc')
    await waitFor(() => expect(calls.at(-1)?.search).toContain('sort=price_asc'))
  })

  describe('with the summary the server loads', () => {
    const cheapest = car({ id: 'c9', slug: 'toyota-agya-2023', brand: 'Toyota', model: 'Agya', daily_rate: 300000 })
    const summary = { total: 5, fromPrice: 300000, categoryCounts: { city: 2, suv: 3, mpv: 0, sedan: 0, luxury: 0, van: 0, pickup: 0 }, cheapest }

    it('says how many cars there are and from what price', async () => {
      mockApi({ 'GET /cars': list([car()]) })
      renderApp(<CatalogPage summary={summary} />)
      expect(await screen.findByText('5 cars from Rp 300.000 / day')).toBeInTheDocument()
    })

    it('says "1 car" in the singular', async () => {
      mockApi({ 'GET /cars': list([car()]) })
      renderApp(<CatalogPage summary={{ ...summary, total: 1 }} />)
      expect(await screen.findByText('1 car from Rp 300.000 / day')).toBeInTheDocument()
    })

    it('says nothing about a price when no car matches', async () => {
      mockApi({ 'GET /cars': list([]) })
      renderApp(<CatalogPage summary={{ total: 0, fromPrice: null, categoryCounts: {}, cheapest: null }} />)
      await screen.findByRole('heading', { name: 'No car matches these filters' })
      expect(screen.queryByText(/from Rp/)).not.toBeInTheDocument()
    })

    it('highlights the lowest rate as a link that keeps the chosen dates', async () => {
      mockApi({ 'GET /cars': list([car()]) })
      renderApp(<CatalogPage summary={summary} />, { route: `/?from=${start}&to=${end}` })
      const tiles = within(await screen.findByRole('list', { name: 'Highlights' }))
      const lowest = tiles.getByRole('link', { name: /Lowest daily rate/ })
      expect(lowest).toHaveTextContent('Toyota Agya 2023')
      expect(lowest).toHaveTextContent('Rp 300.000 / day')
      expect(lowest).toHaveAttribute('href', `/cars/toyota-agya-2023?from=${start}&to=${end}`)
      expect(tiles.getAllByRole('link')).toHaveLength(1)
    })

    it('shows no highlights when nothing matches', async () => {
      mockApi({ 'GET /cars': list([]) })
      renderApp(<CatalogPage summary={{ total: 0, fromPrice: null, categoryCounts: {}, cheapest: null }} />)
      await screen.findByRole('heading', { name: 'No car matches these filters' })
      expect(screen.queryByRole('list', { name: 'Highlights' })).not.toBeInTheDocument()
    })

    it('shows a chip with the count for each type that has cars, and hides the empty ones', async () => {
      mockApi({ 'GET /cars': list([car()]) })
      renderApp(<CatalogPage summary={summary} />)
      await screen.findByText('Honda Brio 2023')
      const group = screen.getByRole('group', { name: 'Type of car' })
      expect(within(group).getByRole('button', { name: 'All types' })).toHaveAttribute('aria-pressed', 'true')
      expect(within(group).getByRole('button', { name: 'City car (2)' })).toBeInTheDocument()
      expect(within(group).getByRole('button', { name: 'SUV (3)' })).toBeInTheDocument()
      expect(within(group).queryByRole('button', { name: /^MPV/ })).not.toBeInTheDocument()
    })
  })

  it('shows the promotion banner the partner set, above the search', async () => {
    mockApi({ 'GET /cars': list([car()]) })
    renderApp(<CatalogPage banners={[{ id: 'b1', image_url: null, title: 'Year-end rates', text: 'Book early.', link: '/', link_label: 'See cars' }]} />)
    const heading = await screen.findByRole('heading', { name: 'Year-end rates' })
    const search = screen.getByRole('heading', { level: 1 })
    expect(heading.compareDocumentPosition(search) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('shows no banner when the partner has none', async () => {
    mockApi({ 'GET /cars': list([car()]) })
    renderApp(<CatalogPage banners={[]} />)
    await screen.findByText('Honda Brio 2023')
    expect(document.querySelector('.promo')).toBeNull()
  })

  it('filters by type with a chip and keeps the chosen dates', async () => {
    const calls = mockApi({ 'GET /cars': list([car()]) })
    renderApp(<CatalogPage />, { route: `/?from=${start}&to=${end}&page=2` })
    await screen.findByText('Honda Brio 2023')
    await userEvent.click(screen.getByRole('button', { name: 'SUV' }))
    await waitFor(() => expect(calls.at(-1)?.search).toContain('category=suv'))
    expect(calls.at(-1)?.search).toContain(`from=${start}`)
    expect(calls.at(-1)?.search).not.toContain('page=2')
    expect(screen.getByRole('button', { name: 'SUV' })).toHaveAttribute('aria-pressed', 'true')
    await userEvent.click(screen.getByRole('button', { name: 'All types' }))
    await waitFor(() => expect(calls.at(-1)?.search).not.toContain('category='))
  })

  describe('the section before you book', () => {
    const cheapest = car({ id: 'c9', slug: 'toyota-agya-2023', brand: 'Toyota', model: 'Agya', daily_rate: 300000 })
    const summary = { total: 1, fromPrice: 300000, categoryCounts: {}, cheapest }

    it('prices the cheapest car for the chosen dates as the sum it is', async () => {
      mockApi({ 'GET /cars': list([car()]) })
      renderApp(<CatalogPage summary={summary} />, { route: `/?from=${start}&to=${end}` })
      await screen.findByText('Honda Brio 2023')
      const price = within(screen.getByLabelText('Price'))
      expect(price.getByText('3 days × Rp 300.000')).toBeInTheDocument()
      expect(price.getByText('Rp 900.000', { selector: '.sum-total span:last-child' })).toBeInTheDocument()
      expect(screen.getByText('Your dates: Toyota Agya 2023, 3 days')).toBeInTheDocument()
      expect(screen.getByText('The return day is not charged.')).toBeInTheDocument()
    })

    it('uses the length of the chosen rental, not the example length', async () => {
      mockApi({ 'GET /cars': list([car()]) })
      renderApp(<CatalogPage summary={summary} />, { route: `/?from=${start}&to=${addDays(start, 5)}` })
      await screen.findByText('Honda Brio 2023')
      const price = within(screen.getByLabelText('Price'))
      expect(price.getByText('5 days × Rp 300.000')).toBeInTheDocument()
      expect(price.getByText('Rp 1.500.000', { selector: '.sum-total span:last-child' })).toBeInTheDocument()
    })

    it('labels the price as an example when no dates are chosen', async () => {
      mockApi({ 'GET /cars': list([car()]) })
      renderApp(<CatalogPage summary={summary} />)
      await screen.findByText('Honda Brio 2023')
      expect(screen.getByText('Example: Toyota Agya 2023, 3 days')).toBeInTheDocument()
      expect(within(screen.getByLabelText('Price')).getByText('3 days × Rp 300.000')).toBeInTheDocument()
    })

    it('shows no price at all when there is no car to price', async () => {
      mockApi({ 'GET /cars': list([car()]) })
      renderApp(<CatalogPage />)
      await screen.findByText('Honda Brio 2023')
      expect(screen.queryByLabelText('Price')).not.toBeInTheDocument()
      expect(screen.getByRole('heading', { name: 'Before you book' })).toBeInTheDocument()
    })

    it('shows what happens after booking with the real status labels', async () => {
      mockApi({ 'GET /cars': list([car()]) })
      renderApp(<CatalogPage />)
      await screen.findByText('Honda Brio 2023')
      const path = within(screen.getByRole('list', { name: 'What happens after you book' }))
      expect(path.getAllByRole('listitem')).toHaveLength(3)
      for (const label of ['Waiting for payment', 'Confirmed', 'Cancelled']) expect(path.getByText(label)).toBeInTheDocument()
      expect(path.getByText(/depends on how many days are left before pickup/)).toBeInTheDocument()
    })

    it('does not print a hold length, because the partner sets it', async () => {
      mockApi({ 'GET /cars': list([car()]) })
      renderApp(<CatalogPage summary={summary} />)
      await screen.findByText('Honda Brio 2023')
      expect(screen.queryByText(/\d+ minutes/)).not.toBeInTheDocument()
    })

    it('no longer shows feature cards with one-word claims', async () => {
      mockApi({ 'GET /cars': list([car()]) })
      renderApp(<CatalogPage summary={summary} />)
      await screen.findByText('Honda Brio 2023')
      for (const heading of ['Why book here', 'How it works', 'Clear prices', 'Pay online', 'Cancel online']) expect(screen.queryByRole('heading', { name: heading })).not.toBeInTheDocument()
    })
  })

  it('gives each car its specifications with a text label for every icon', async () => {
    mockApi({ 'GET /cars': list([car()]) })
    renderApp(<CatalogPage />)
    await screen.findByText('Honda Brio 2023')
    const specs = screen.getByRole('list', { name: 'Specifications' })
    for (const text of ['City car', '5 seats', 'Automatic', 'Petrol']) expect(within(specs).getByText(text)).toBeInTheDocument()
    expect(specs.querySelectorAll('svg[aria-hidden="true"]')).toHaveLength(4)
  })

  it('ignores values that are not in the lists the API accepts', async () => {
    const calls = mockApi({ 'GET /cars': list([car()]) })
    renderApp(<CatalogPage />, { route: '/?category=boat&transmission=cvt&seats_min=-3&price_max=abc&sort=random&page=0' })
    await screen.findByText('Honda Brio 2023')
    for (const part of ['category=', 'transmission=', 'seats_min=', 'price_max=']) expect(calls[0].search).not.toContain(part)
    expect(calls[0].search).toContain('sort=newest')
    expect(calls[0].search).toContain('page=1')
  })

  it('searches again with the chosen dates when the form is submitted', async () => {
    const calls = mockApi({ 'GET /cars': list([car()]) })
    renderApp(<CatalogPage />)
    await screen.findByText('Honda Brio 2023')
    await userEvent.type(screen.getByLabelText('Pickup date'), start)
    await userEvent.type(screen.getByLabelText('Return date'), end)
    await userEvent.click(screen.getByRole('button', { name: 'Search cars' }))
    await waitFor(() => expect(calls.at(-1)?.search).toContain(`from=${start}`))
    expect(calls.at(-1)?.search).toContain(`to=${end}`)
    expect(await screen.findByRole('heading', { level: 1 })).toHaveAccessibleName(`Cars free from ${start} to ${end}`)
  })

  it('does not search when the return date is before the pickup date and explains why', async () => {
    const calls = mockApi({ 'GET /cars': list([car()]) })
    renderApp(<CatalogPage />)
    await screen.findByText('Honda Brio 2023')
    const before = calls.length
    await userEvent.type(screen.getByLabelText('Pickup date'), end)
    await userEvent.type(screen.getByLabelText('Return date'), start)
    await userEvent.click(screen.getByRole('button', { name: 'Search cars' }))
    expect(await screen.findByText('The return date must be after the pickup date.')).toBeInTheDocument()
    expect(calls.length).toBe(before)
  })

  it('asks for the second date when only one is given', async () => {
    mockApi({ 'GET /cars': list([car()]) })
    renderApp(<CatalogPage />)
    await screen.findByText('Honda Brio 2023')
    await userEvent.type(screen.getByLabelText('Pickup date'), start)
    await userEvent.click(screen.getByRole('button', { name: 'Search cars' }))
    expect(await screen.findByText('Choose a return date.')).toBeInTheDocument()
  })

  it('clears every filter', async () => {
    const calls = mockApi({ 'GET /cars': list([car()]) })
    renderApp(<CatalogPage />, { route: `/?from=${start}&to=${end}&category=suv` })
    await screen.findByText('Honda Brio 2023')
    await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
    await waitFor(() => expect(calls.at(-1)?.search).not.toContain('from='))
    expect(await screen.findByRole('heading', { level: 1, name: 'Choose your dates' })).toBeInTheDocument()
  })

  it('pages through the results', async () => {
    const calls = mockApi({ 'GET /cars': (request: Request) => new Response(JSON.stringify(list([car()], { total: 30, page: new URL(request.url).searchParams.get('page') === '2' ? 2 : 1 })), { status: 200 }) })
    renderApp(<CatalogPage />)
    await screen.findByText('Page 1 of 3')
    expect(screen.queryByRole('button', { name: 'Previous page' })).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Next page' }))
    await screen.findByText('Page 2 of 3')
    expect(calls.at(-1)?.search).toContain('page=2')
    expect(screen.getByRole('button', { name: 'Previous page' })).toBeEnabled()
  })

  it('does not show pages when everything fits on one', async () => {
    mockApi({ 'GET /cars': list([car()]) })
    renderApp(<CatalogPage />)
    await screen.findByText('Honda Brio 2023')
    expect(screen.queryByRole('navigation', { name: 'Pages' })).not.toBeInTheDocument()
  })

  it('prices every car with the driver when the visitor asks for one and passes the choice on to the car page', async () => {
    mockApi({ 'GET /cars': list([car()]) })
    renderApp(<CatalogPage />, { route: `/?from=${start}&to=${end}&rental=with_driver` })
    expect(await screen.findByText('Rp 500.000 / day')).toBeInTheDocument()
    expect(screen.getByText('Driver included')).toBeInTheDocument()
    expect(screen.getByText('Rp 1.500.000 for 3 days')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Honda Brio/ })).toHaveAttribute('href', `/cars/honda-brio-2023?from=${start}&to=${end}&rental=with_driver`)
  })

  it('asks for the rental type first and switches the prices when it changes', async () => {
    mockApi({ 'GET /cars': list([car()]) })
    renderApp(<CatalogPage />)
    await screen.findByText('Rp 350.000 / day')
    expect(screen.queryByText('Driver included')).not.toBeInTheDocument()
    await userEvent.selectOptions(screen.getByLabelText('Rental'), 'with_driver')
    await userEvent.click(screen.getByRole('button', { name: 'Search cars' }))
    expect(await screen.findByText('Rp 500.000 / day')).toBeInTheDocument()
  })

  it('does not claim a lowest price for a rental with a driver, and shows the driver price on the highlight', async () => {
    const cheapest = car({ id: 'c9', slug: 'toyota-agya-2023', brand: 'Toyota', model: 'Agya', daily_rate: 300000 })
    mockApi({ 'GET /cars': list([car()]) })
    renderApp(<CatalogPage summary={{ total: 5, fromPrice: 300000, categoryCounts: {}, cheapest }} />, { route: '/?rental=with_driver' })
    expect(await screen.findByText('5 cars')).toBeInTheDocument()
    expect(screen.queryByText(/from Rp/)).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Lowest daily rate/ })).toHaveTextContent('Rp 450.000 / day, driver included')
  })

  it('says which cars are on the page when the results run to several pages, beside the type chips', async () => {
    mockApi({ 'GET /cars': (request: Request) => new Response(JSON.stringify(list([car()], { total: 30, page: new URL(request.url).searchParams.get('page') === '2' ? 2 : 1 })), { status: 200 }) })
    renderApp(<CatalogPage />)
    expect(await screen.findByText('1–10 of 30 cars')).toBeInTheDocument()
    expect(screen.getByText('1–10 of 30 cars').closest('.results-head')).toContainElement(screen.getByRole('group', { name: 'Type of car' }))
    await userEvent.click(screen.getByRole('button', { name: 'Next page' }))
    expect(await screen.findByText('11–20 of 30 cars')).toBeInTheDocument()
  })

  it('offers numbered pages and jumps to the one clicked', async () => {
    const calls = mockApi({ 'GET /cars': (request: Request) => new Response(JSON.stringify(list([car()], { total: 100, page: Number(new URL(request.url).searchParams.get('page') ?? 1) })), { status: 200 }) })
    renderApp(<CatalogPage />)
    await screen.findByText('1–10 of 100 cars')
    const pager = within(screen.getByRole('navigation', { name: 'Pages' }))
    expect([...pager.getByRole('list').querySelectorAll('li')].map((item) => item.textContent)).toEqual(['1', '2', '3', '4', '5', '…', '10'])
    await userEvent.click(pager.getByRole('button', { name: 'Page 3' }))
    await screen.findByText('21–30 of 100 cars')
    expect(calls.at(-1)?.search).toContain('page=3')
    expect(within(screen.getByRole('navigation', { name: 'Pages' })).getByRole('button', { name: 'Page 3' })).toHaveAttribute('aria-current', 'page')
  })

  it('lets the visitor choose how many cars to show and starts again from the first page', async () => {
    const calls = mockApi({ 'GET /cars': (request: Request) => new Response(JSON.stringify(list([car()], { total: 100, page: Number(new URL(request.url).searchParams.get('page') ?? 1), per_page: Number(new URL(request.url).searchParams.get('per_page') ?? 12) })), { status: 200 }) })
    renderApp(<CatalogPage />, { route: '/?page=3' })
    await screen.findByText('25–36 of 100 cars')
    await userEvent.selectOptions(screen.getByLabelText('Per page'), '48')
    await screen.findByText('1–48 of 100 cars')
    expect(calls.at(-1)?.search).toContain('per_page=48')
    expect(calls.at(-1)?.search).toContain('page=1')
  })
})

describe('the filter sheet on a narrow screen', () => {
  beforeEach(() => {
    vi.stubGlobal('matchMedia', (query: string) => ({ matches: true, media: query, addEventListener: () => undefined, removeEventListener: () => undefined }))
  })

  const carsByTotal = (request: Request) => {
    const search = new URL(request.url).searchParams
    const total = search.get('transmission') === 'manual' ? 4 : 9
    return new Response(JSON.stringify(list([car()], { total, per_page: Number(search.get('per_page') ?? 12) })), { status: 200 })
  }

  it('opens from the toggle, shows a live count on the button and applies the draft', async () => {
    const calls = mockApi({ 'GET /cars': carsByTotal })
    renderApp(<CatalogPage />)
    await screen.findByText('Honda Brio 2023')
    await userEvent.click(screen.getByRole('button', { name: 'Filters' }))
    const sheet = within(screen.getByRole('dialog', { name: 'Filters' }))
    expect(await sheet.findByRole('button', { name: 'Show 9 cars' })).toBeInTheDocument()
    await userEvent.selectOptions(sheet.getByLabelText('Transmission'), 'manual')
    const apply = await sheet.findByRole('button', { name: 'Show 4 cars' })
    expect(calls.at(-1)?.search).toContain('per_page=1')
    await userEvent.click(apply)
    await waitFor(() => expect(calls.at(-1)?.search).toContain('transmission=manual'))
    expect(screen.queryByRole('dialog', { name: 'Filters' })).not.toBeInTheDocument()
  })

  it('says why it cannot apply when no car matches', async () => {
    mockApi({ 'GET /cars': (request: Request) => new Response(JSON.stringify(list([], { total: new URL(request.url).searchParams.get('per_page') === '1' ? 0 : 1 })), { status: 200 }) })
    renderApp(<CatalogPage />)
    await userEvent.click(await screen.findByRole('button', { name: 'Filters' }))
    const none = await within(screen.getByRole('dialog', { name: 'Filters' })).findByRole('button', { name: 'No cars match these filters' })
    expect(none).toBeDisabled()
  })
})

describe('promotions on the cards', () => {
  const flash = { name: 'Flash sale', code: null, discount_type: 'percent' as const, discount_value: 20, ends_at: '2099-12-02T16:00:00Z', min_days: null }

  it('shows the regular price struck out, the tag, the end time and the discounted total', async () => {
    mockApi({ 'GET /cars': list([car({ promotion: flash })]) })
    renderApp(<CatalogPage />, { route: `/?from=${start}&to=${end}` })
    await screen.findByRole('heading', { name: 'Honda Brio 2023' })
    expect(screen.getByText('Rp 350.000', { selector: 's' })).toBeInTheDocument()
    expect(screen.getByText('Rp 280.000 / day')).toBeInTheDocument()
    expect(screen.getByText('−20%')).toBeInTheDocument()
    expect(screen.getByText('Until 2 Dec 2099, 23:00 WIB')).toBeInTheDocument()
    expect(screen.queryByText(/Flash sale/)).not.toBeInTheDocument()
    expect(screen.getByText('Rp 840.000 for 3 days')).toBeInTheDocument()
  })

  it('shows a fixed discount as a tag and leaves the daily price alone', async () => {
    mockApi({ 'GET /cars': list([car({ promotion: { ...flash, discount_type: 'fixed', discount_value: 50000, ends_at: null } })]) })
    renderApp(<CatalogPage />)
    await screen.findByRole('heading', { name: 'Honda Brio 2023' })
    expect(screen.getByText('−Rp 50.000')).toBeInTheDocument()
    expect(screen.getByText('Rp 350.000 / day')).toBeInTheDocument()
    expect(document.querySelector('s')).toBeNull()
  })

  it('shows nothing extra when a car has no promotion', async () => {
    mockApi({ 'GET /cars': list([car()]) })
    renderApp(<CatalogPage />)
    await screen.findByRole('heading', { name: 'Honda Brio 2023' })
    expect(document.querySelector('.promo-tag')).toBeNull()
  })
})

describe('the lowest rate tile', () => {
  const sale = { name: 'Flash sale', code: null, discount_type: 'percent' as const, discount_value: 15, ends_at: null, min_days: null }

  it('shows the price after the discount with the regular price struck out', async () => {
    const cheapest = car({ slug: 'toyota-agya-2023', brand: 'Toyota', model: 'Agya', daily_rate: 300000, promotion: sale })
    mockApi({ 'GET /cars': list([cheapest]) })
    renderApp(<CatalogPage summary={{ total: 1, fromPrice: 255000, categoryCounts: {}, cheapest }} />)
    const tile = await screen.findByRole('list', { name: 'Highlights' })
    expect(within(tile).getByText('Rp 300.000', { selector: 's' })).toBeInTheDocument()
    expect(tile).toHaveTextContent('Rp 255.000 / day')
  })
})
