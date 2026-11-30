import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { PromoBanner, PromoBanners } from './PromoBanner'

const banner = { id: 'b1', image_url: null as string | null, title: 'Year-end rates', text: 'Book before 20 December.', link: '/?category=suv', link_label: 'See SUVs' }

function show(overrides: Partial<typeof banner> = {}) {
  return render(
    <MemoryRouter>
      <PromoBanner banner={{ ...banner, ...overrides }} />
    </MemoryRouter>,
  )
}

describe('PromoBanner', () => {
  it('shows the headline and the text', () => {
    show()
    expect(screen.getByRole('heading', { name: 'Year-end rates' })).toBeInTheDocument()
    expect(screen.getByText('Book before 20 December.')).toBeInTheDocument()
  })

  it('links to a page on this site without leaving it', () => {
    show()
    const link = screen.getByRole('link', { name: 'See SUVs' })
    expect(link).toHaveAttribute('href', '/?category=suv')
    expect(link).not.toHaveAttribute('rel')
  })

  it('opens an outside address safely', () => {
    show({ link: 'https://example.com/promo' })
    const link = screen.getByRole('link', { name: 'See SUVs' })
    expect(link).toHaveAttribute('href', 'https://example.com/promo')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('uses a neutral label when the partner gave none', () => {
    show({ link_label: '' })
    expect(screen.getByRole('link', { name: 'See details' })).toBeInTheDocument()
  })

  it('has no button when there is no link, and no paragraph when there is no text', () => {
    show({ link: '', text: '' })
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Year-end rates' }).parentElement?.querySelector('p')).toBeNull()
  })
})

describe('PromoBanners', () => {
  const three = [
    { id: 'b1', image_url: null, title: 'First', text: 'One', link: '/', link_label: 'Go one' },
    { id: 'b2', image_url: null, title: 'Second', text: 'Two', link: '/?category=suv', link_label: 'Go two' },
    { id: 'b3', image_url: null, title: 'Third', text: 'Three', link: '', link_label: '' },
  ]

  function carousel(banners = three) {
    return render(
      <MemoryRouter>
        <PromoBanners banners={banners} />
      </MemoryRouter>,
    )
  }

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('shows nothing without banners and a plain banner for one', () => {
    const { container } = carousel([])
    expect(container).toBeEmptyDOMElement()
    cleanup()
    carousel([three[0]])
    expect(screen.getByRole('heading', { name: 'First' })).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(document.querySelector('[aria-roledescription="carousel"]')).toBeNull()
  })

  it('is a carousel for several, with one slide in the accessibility tree at a time', () => {
    carousel()
    expect(screen.getByRole('region', { name: 'Promotions' })).toHaveAttribute('aria-roledescription', 'carousel')
    expect(screen.getByRole('heading', { name: 'First' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Second' })).not.toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: /Banner \d of 3/ })).toHaveLength(3)
    expect(screen.getByRole('button', { name: 'Banner 1 of 3' })).toHaveAttribute('aria-current', 'true')
  })

  it('moves with Next, Previous and the dots, and wraps around', async () => {
    carousel()
    await userEvent.click(screen.getByRole('button', { name: 'Next banner' }))
    expect(screen.getByRole('heading', { name: 'Second' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Banner 3 of 3' }))
    expect(screen.getByRole('heading', { name: 'Third' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Next banner' }))
    expect(screen.getByRole('heading', { name: 'First' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Previous banner' }))
    expect(screen.getByRole('heading', { name: 'Third' })).toBeInTheDocument()
  })

  it('advances by itself and can be paused', async () => {
    vi.useFakeTimers()
    carousel()
    act(() => void vi.advanceTimersByTime(6000))
    expect(screen.getByRole('heading', { name: 'Second' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Pause the banners' }))
    expect(screen.getByRole('button', { name: 'Play the banners' })).toHaveAttribute('aria-pressed', 'true')
    act(() => void vi.advanceTimersByTime(30000))
    expect(screen.getByRole('heading', { name: 'Second' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Play the banners' }))
    act(() => void vi.advanceTimersByTime(6000))
    expect(screen.getByRole('heading', { name: 'Third' })).toBeInTheDocument()
  })

  it('stops while the pointer or the keyboard is on it', () => {
    vi.useFakeTimers()
    carousel()
    const region = screen.getByRole('region', { name: 'Promotions' })
    fireEvent.mouseEnter(region)
    act(() => void vi.advanceTimersByTime(20000))
    expect(screen.getByRole('heading', { name: 'First' })).toBeInTheDocument()
    fireEvent.mouseLeave(region)
    act(() => void vi.advanceTimersByTime(6000))
    expect(screen.getByRole('heading', { name: 'Second' })).toBeInTheDocument()
  })

  it('does not move by itself, and has no pause button, when the visitor asked for less motion', () => {
    vi.useFakeTimers()
    vi.stubGlobal('matchMedia', (query: string) => ({ matches: query.includes('reduced-motion'), addEventListener: () => undefined, removeEventListener: () => undefined }))
    carousel()
    act(() => void vi.advanceTimersByTime(30000))
    expect(screen.getByRole('heading', { name: 'First' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Pause the banners' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Next banner' })).toBeInTheDocument()
  })

  it('keeps each slide\'s own link', async () => {
    carousel()
    expect(screen.getByRole('link', { name: 'Go one' })).toHaveAttribute('href', '/')
    await userEvent.click(screen.getByRole('button', { name: 'Next banner' }))
    expect(screen.getByRole('link', { name: 'Go two' })).toHaveAttribute('href', '/?category=suv')
  })
})

describe('the banner image', () => {
  it('fills the whole block behind the text, as decoration', () => {
    const { container } = render(
      <MemoryRouter>
        <PromoBanner banner={{ ...banner, image_url: 'https://cdn.example.test/banner.jpg' }} />
      </MemoryRouter>,
    )
    const section = container.querySelector('section.promo') as HTMLElement
    expect(section).toHaveAttribute('data-image', 'yes')
    const image = section.querySelector('.promo-photo img')
    expect(image).toHaveAttribute('src', 'https://cdn.example.test/banner.jpg')
    expect(image).toHaveAttribute('alt', '')
    expect(section.querySelector('.promo-photo')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByRole('heading', { name: 'Year-end rates' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'See SUVs' })).toBeInTheDocument()
  })

  it('shows no image element and no image mark without one', () => {
    const { container } = render(
      <MemoryRouter>
        <PromoBanner banner={banner} />
      </MemoryRouter>,
    )
    expect(container.querySelector('img')).toBeNull()
    expect(container.querySelector('section.promo')).not.toHaveAttribute('data-image')
  })

  it('gives each slide of a carousel its own image', () => {
    const { container } = render(
      <MemoryRouter>
        <PromoBanners
          banners={[
            { id: 'a', image_url: 'https://cdn.example.test/a.jpg', title: 'A', text: '', link: '', link_label: '' },
            { id: 'b', image_url: null, title: 'B', text: '', link: '', link_label: '' },
          ]}
        />
      </MemoryRouter>,
    )
    expect(container.querySelector('section.promo-carousel')).toHaveAttribute('data-image', 'yes')
    expect(container.querySelectorAll('.promo-photo')).toHaveLength(1)
    expect(container.querySelector('.promo-slide .promo-photo img')).toHaveAttribute('src', 'https://cdn.example.test/a.jpg')
  })
})
