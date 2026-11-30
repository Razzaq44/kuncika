import { afterEach, describe, expect, it, vi } from 'vitest'
import { loadSiteTheme, themeCss } from './siteTheme'

const names = ['bg', 'surface', 'text', 'muted', 'line', 'rule', 'panel', 'panel-line', 'brand', 'on-brand', 'brand-text', 'cta', 'on-cta', 'cta-border', 'ink', 'on-ink']
const set = (color: string) => Object.fromEntries(names.map((name) => [name, color]))

afterEach(() => vi.unstubAllGlobals())

const answer = (body: unknown, ok = true) => vi.stubGlobal('fetch', vi.fn(async () => ({ ok, json: async () => body })))

describe('the saved site colors', () => {
  it('gives nothing to inject when no colors are saved', async () => {
    answer({ data: null })
    expect(await loadSiteTheme()).toBeNull()
    expect(themeCss(null)).toBe('')
  })

  it('writes both themes and keeps the storefront-only tokens following them', async () => {
    answer({ data: { tokens: { light: set('#112233'), dark: set('#aabbcc') } } })
    const css = themeCss(await loadSiteTheme())
    expect(css).toContain(':root {')
    expect(css).toContain("--brand: #112233;")
    expect(css).toContain(":root[data-theme='dark'] {")
    expect(css).toContain('--text: #aabbcc;')
    expect(css).toContain('--wash: var(--panel);')
    expect(css).toContain('--primary: var(--brand-text);')
  })

  it('falls back to the built-in look when the API is down or answers badly', async () => {
    answer({}, false)
    expect(await loadSiteTheme()).toBeNull()
    vi.stubGlobal('fetch', vi.fn(async () => Promise.reject(new Error('down'))))
    expect(await loadSiteTheme()).toBeNull()
  })

  it('refuses a value that is not a plain hex color', async () => {
    answer({ data: { tokens: { light: { ...set('#112233'), bg: 'red;}body{display:none' }, dark: set('#aabbcc') } } })
    expect(await loadSiteTheme()).toBeNull()
  })
})
