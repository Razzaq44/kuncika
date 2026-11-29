import type { Schemas } from '../api/queries'

export type Promotion = Schemas['Promotion']

export function promoDiscount(promotion: Promotion | null | undefined, subtotal: number, days: number): number {
  if (!promotion || (promotion.min_days != null && days < promotion.min_days)) return 0
  const amount = promotion.discount_type === 'percent' ? Math.floor((subtotal * promotion.discount_value) / 100) : promotion.discount_value
  return Math.max(0, Math.min(amount, subtotal))
}

export function percentOff(promotion: Promotion | null | undefined, dailyPrice: number, days: number | null): number {
  if (!promotion || promotion.discount_type !== 'percent') return 0
  if (promotion.min_days != null && (days === null || days < promotion.min_days)) return 0
  return Math.floor((dailyPrice * promotion.discount_value) / 100)
}
