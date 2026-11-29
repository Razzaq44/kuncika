import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ApiError, describeField, errorText } from '../api/errors'
import { Layout } from '../components/Layout'
import { AuthProvider } from '../auth/AuthContext'
import { MemoryRouter } from 'react-router-dom'
import { formatDate, formatDays, validateRange } from '../lib/dates'
import { emailProblem } from '../lib/validation'
import { I18nProvider } from './I18nContext'
import { parseLocale } from './locale'
import { en } from './messages.en'
import { id } from './messages.id'
import { translate } from './translate'

const placeholders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort()
const text = (message: unknown) => (typeof message === 'string' ? [message] : Object.values(message as Record<string, string>))

describe('the message catalogs', () => {
  it('have the same keys in English and Indonesian', () => {
    expect(Object.keys(id).sort()).toEqual(Object.keys(en).sort())
  })

  it('use the same placeholders in both languages', () => {
    for (const key of Object.keys(en) as (keyof typeof en)[]) {
      expect(text(id[key]).flatMap(placeholders).sort(), key).toEqual(text(en[key]).flatMap(placeholders).sort())
    }
  })

  it('leave no message empty', () => {
    for (const catalog of [en, id]) {
      for (const [key, message] of Object.entries(catalog)) expect(text(message).every((part) => part.trim() !== ''), key).toBe(true)
    }
  })
})

describe('translate', () => {
  it('fills placeholders and picks the plural form', () => {
    expect(translate('en', 'common.days', { count: 1 })).toBe('1 day')
    expect(translate('en', 'common.days', { count: 3 })).toBe('3 days')
    expect(translate('id', 'common.days', { count: 3 })).toBe('3 hari')
    expect(translate('id', 'pager.status', { page: 2, pages: 5 })).toBe('Halaman 2 dari 5')
  })

  it('falls back to English for an unknown locale', () => {
    expect(parseLocale('fr')).toBe('en')
    expect(parseLocale(undefined)).toBe('en')
    expect(parseLocale('id')).toBe('id')
  })
})

describe('dates, checks and errors in Indonesian', () => {
  it('names the months and the days in Indonesian', () => {
    expect(formatDate('2026-08-17', 'id')).toBe('17 Agu 2026')
    expect(formatDate('2026-08-17')).toBe('17 Aug 2026')
    expect(formatDays(1, 'id')).toBe('1 hari')
  })

  it('words the form problems in the chosen language', () => {
    expect(validateRange({ start: '', end: '' }, new Date(), 'id')).toEqual({ start: 'Pilih tanggal pengambilan.', end: 'Pilih tanggal pengembalian.' })
    expect(emailProblem('', 'id')).toBe('Masukkan alamat email Anda.')
    expect(describeField('required', 'id')).toBe('Kolom ini wajib diisi.')
  })

  it('translates known API error codes and keeps the server text for the rest', () => {
    expect(errorText(new ApiError(429, 'rate_limited', 'x'), 'id')).toBe('Terlalu banyak percobaan. Tunggu semenit lalu coba lagi.')
    expect(errorText(new ApiError(409, 'something_new', 'Server said this'), 'id')).toBe('Server said this')
  })
})

describe('the language switch', () => {
  function renderLayout(locale: 'en' | 'id') {
    return render(
      <MemoryRouter>
        <I18nProvider locale={locale}>
          <AuthProvider>
            <Layout>
              <p>Page</p>
            </Layout>
          </AuthProvider>
        </I18nProvider>
      </MemoryRouter>,
    )
  }

  beforeEach(() => {
    document.cookie = 'locale=; max-age=0; path=/'
  })

  it('shows the header in Indonesian when the locale is id', () => {
    renderLayout('id')
    const nav = within(screen.getByRole('navigation', { name: 'Utama' }))
    expect(nav.getByRole('link', { name: 'Mobil' })).toBeInTheDocument()
    expect(nav.getByRole('link', { name: 'Bantuan' })).toBeInTheDocument()
  })

  it('switches the page language, remembers it in a cookie and sets the html lang', async () => {
    renderLayout('en')
    await userEvent.click(screen.getAllByRole('button', { name: 'Switch to Bahasa Indonesia' })[0])
    expect(within(screen.getByRole('navigation', { name: 'Utama' })).getByRole('link', { name: 'Mobil' })).toBeInTheDocument()
    expect(document.cookie).toContain('locale=id')
    expect(document.documentElement.lang).toBe('id')
    await act(async () => userEvent.click(screen.getAllByRole('button', { name: 'Ganti ke English' })[0]))
    expect(within(screen.getByRole('navigation', { name: 'Main' })).getByRole('link', { name: 'Cars' })).toBeInTheDocument()
    expect(document.documentElement.lang).toBe('en')
  })
})
