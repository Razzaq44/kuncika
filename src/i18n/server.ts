import { cookies } from 'next/headers'
import { localeCookie, parseLocale, type Locale } from './locale'

export async function getLocale(): Promise<Locale> {
  return parseLocale((await cookies()).get(localeCookie)?.value)
}
