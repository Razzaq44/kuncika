const tokenNames = ['bg', 'surface', 'text', 'muted', 'line', 'rule', 'panel', 'panel-line', 'brand', 'on-brand', 'brand-text', 'cta', 'on-cta', 'cta-border', 'ink', 'on-ink'] as const

type TokenSet = Record<(typeof tokenNames)[number], string>
export type SiteTheme = { light: TokenSet; dark: TokenSet }

const hex = /^#[0-9a-f]{6}$/i

const isTokenSet = (value: unknown): value is TokenSet =>
  typeof value === 'object' && value !== null && tokenNames.every((name) => hex.test((value as Record<string, unknown>)[name] as string))

export function themeCss(theme: SiteTheme | null): string {
  if (!theme) return ''
  const block = (set: TokenSet, primary: string, onPrimary: string, indent: string) =>
    [...tokenNames.map((name) => `--${name}: ${set[name]}`), '--wash: var(--panel)', `--primary: ${primary}`, `--on-primary: ${onPrimary}`].map((line) => `${indent}${line};`).join('\n')
  return `:root {\n${block(theme.light, 'var(--brand)', 'var(--on-brand)', '  ')}\n}\n:root[data-theme='dark'] {\n${block(theme.dark, 'var(--brand-text)', 'var(--bg)', '  ')}\n}\n`
}

export async function loadSiteTheme(): Promise<SiteTheme | null> {
  try {
    const response = await fetch(`${process.env.API_URL ?? 'http://localhost:8080'}/api/v1/theme`, { cache: 'no-store' })
    if (!response.ok) return null
    const body = (await response.json()) as { data: { tokens?: { light?: unknown; dark?: unknown } } | null }
    const tokens = body.data?.tokens
    if (!isTokenSet(tokens?.light) || !isTokenSet(tokens?.dark)) return null
    return { light: tokens.light, dark: tokens.dark }
  } catch {
    return null
  }
}
