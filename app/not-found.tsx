import type { Metadata } from 'next'
import { loadSiteName } from '../src/lib/business'
import { NotFoundPage } from '../src/views/NotFoundPage'

export async function generateMetadata(): Promise<Metadata> {
  return { title: { absolute: `Page not found · ${await loadSiteName()}` }, robots: { index: false } }
}

export default function NotFound() {
  return <NotFoundPage />
}
