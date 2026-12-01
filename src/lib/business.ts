import { productName } from './site'
import { cached } from './ttlCache'

async function loadBusinessName(): Promise<string | null> {
  const response = await fetch(`${process.env.API_URL ?? 'http://localhost:8080'}/api/v1/business`, { cache: 'no-store' })
  if (!response.ok) return null
  const body = (await response.json()) as { data?: { name?: string | null } }
  return body.data?.name?.trim() || null
}

export async function loadSiteName(): Promise<string> {
  const name = await cached('business-name', 30_000, loadBusinessName).catch(() => null)
  return name || process.env.BRAND_NAME || productName
}
