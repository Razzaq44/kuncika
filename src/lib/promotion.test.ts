import { describe, expect, it } from 'vitest'
import { percentOff, promoDiscount, type Promotion } from './promotion'

const percent: Promotion = { name: 'Flash', code: null, discount_type: 'percent', discount_value: 15, ends_at: null, min_days: null, flash_sale: false, left: null }
const fixed: Promotion = { name: 'Off', code: 'OFF', discount_type: 'fixed', discount_value: 50000, ends_at: null, min_days: 3, flash_sale: false, left: null }

describe('promoDiscount', () => {
  it('takes a percentage of the subtotal and rounds down like the server', () => {
    expect(promoDiscount(percent, 900000, 3)).toBe(135000)
    expect(promoDiscount(percent, 333333, 1)).toBe(49999)
  })

  it('takes a fixed amount but never more than the subtotal', () => {
    expect(promoDiscount({ ...fixed, min_days: null }, 900000, 3)).toBe(50000)
    expect(promoDiscount({ ...fixed, min_days: null }, 30000, 1)).toBe(30000)
  })

  it('gives nothing without a promotion or below the minimum number of days', () => {
    expect(promoDiscount(null, 900000, 3)).toBe(0)
    expect(promoDiscount(fixed, 600000, 2)).toBe(0)
    expect(promoDiscount(fixed, 900000, 3)).toBe(50000)
  })
})

describe('percentOff', () => {
  it('takes the percentage off one day and ignores fixed discounts', () => {
    expect(percentOff(percent, 300000, null)).toBe(45000)
    expect(percentOff(fixed, 300000, 5)).toBe(0)
    expect(percentOff(null, 300000, 5)).toBe(0)
  })

  it('counts a promotion with a minimum length only when the dates are long enough', () => {
    const long = { ...percent, min_days: 5 }
    expect(percentOff(long, 300000, null)).toBe(0)
    expect(percentOff(long, 300000, 4)).toBe(0)
    expect(percentOff(long, 300000, 5)).toBe(45000)
  })
})
