import type { Schemas } from '../api/queries'

export type Promotion = Schemas['Promotion']

export function promoDiscount(promotion: Promotion | null | undefined, subtotal: number, days: number): number {
  if (!promotion || (promotion.min_days != null && days < promotion.min_days)) return 0
  const amount = promotion.discount_type === 'percent' ? Math.floor((subtotal * promotion.discount_value) / 100) : promotion.discount_value
  return Math.max(0, Math.min(amount, subtotal))
}

export function timeLeft(endsAt: string | null, now = Date.now()): { key: 'promo.endsMinutes' | 'promo.endsHours' | 'promo.endsDays'; n: number } | null {
  if (!endsAt) return null
  const minutes = Math.ceil((Date.parse(endsAt) - now) / 60000)
  if (minutes <= 0) return null
  if (minutes < 60) return { key: 'promo.endsMinutes', n: minutes }
  const hours = Math.ceil(minutes / 60)
  if (hours < 48) return { key: 'promo.endsHours', n: hours }
  return { key: 'promo.endsDays', n: Math.ceil(hours / 24) }
}

export function percentOff(promotion: Promotion | null | undefined, dailyPrice: number, days: number | null): number {
  if (!promotion || promotion.discount_type !== 'percent') return 0
  if (promotion.min_days != null && (days === null || days < promotion.min_days)) return 0
  return Math.floor((dailyPrice * promotion.discount_value) / 100)
}
